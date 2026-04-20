from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from django.db import transaction
from django.db.models import Sum, F, Q
from django.utils import timezone
from django.contrib.auth import authenticate
from datetime import datetime, timedelta, date


from .models import (
    BusinessProfile,
    Role,
    User,
    Attendance,
    AuditLog,
    AccountType,
    Account,
    JournalEntry,
    JournalEntryLine,
    Product,
    InventoryLayer,
    InventoryTransaction,
    ExpenseCategory,
    Expense,
    Customer,
    Supplier,
    Invoice,
    InvoiceLine,
    EconomicLoanPlan,
    EconomicProject,
    CalendarEvent,
    ProjectTask,
    ChatMessage,
)
from .serializers import (
    CustomTokenObtainPairSerializer,
    RoleSerializer,
    UserSerializer,
    BusinessProfileSerializer,
    RegistrationSerializer,
    AttendanceSerializer,
    AuditLogSerializer,
    AccountTypeSerializer,
    AccountSerializer,
    JournalEntrySerializer,
    ProductSerializer,
    CustomerSerializer,
    SupplierSerializer,
    InvoiceSerializer,
    InventoryTransactionSerializer,
    ExpenseSerializer,
    ExpenseCategorySerializer,
    EconomicLoanPlanSerializer,
    EconomicProjectSerializer,
    CalendarEventSerializer,
    ProjectTaskSerializer,
    ChatMessageSerializer,
)


class EconomicLoanPlanViewSet(viewsets.ModelViewSet):
    serializer_class = EconomicLoanPlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EconomicLoanPlan.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(
            business_profile=self.request.user.business_profile,
            created_by=self.request.user,
        )


class EconomicProjectViewSet(viewsets.ModelViewSet):
    serializer_class = EconomicProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EconomicProject.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RoleViewSet(viewsets.ModelViewSet):
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Role.objects.filter(
            Q(business_profile__isnull=True)
            | Q(business_profile=self.request.user.business_profile)
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return User.objects.filter(
            business_profile=self.request.user.business_profile, is_active=True
        )

    def create(self, request, *args, **kwargs):
        if not (
            request.user.is_superuser
            or (request.user.role and request.user.role.can_manage_users)
        ):
            return Response(
                {"error": "No tiene permisos para crear usuarios"},
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        username = data.get("username")
        password = data.get("password")
        if not password:
            return Response(
                {"password": ["Password is required for new users."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        role_id = data.get("role")
        user = User.objects.create_user(
            username=username,
            password=password,
            email=data.get("email", ""),
            first_name=data.get("first_name", ""),
            last_name=data.get("last_name", ""),
            business_profile=request.user.business_profile,
            role_id=role_id,
            position=data.get("position", ""),
            base_salary=data.get("base_salary", 0),
            photo=request.FILES.get("photo"),
        )
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        if not (
            request.user.is_superuser
            or (request.user.role and request.user.role.can_manage_users)
        ):
            return Response(
                {"error": "No tiene permisos para editar usuarios"},
                status=status.HTTP_403_FORBIDDEN,
            )

        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        data = request.data

        password = data.get("password")
        if password:
            instance.set_password(password)
            instance.save()

        serializer = self.get_serializer(instance, data=data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        if not (
            request.user.is_superuser
            or (request.user.role and request.user.role.can_manage_users)
        ):
            return Response(
                {"error": "No tiene permisos para borrar usuarios"},
                status=status.HTTP_403_FORBIDDEN,
            )

        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class BusinessProfileViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return BusinessProfile.objects.all()
        if self.request.user.business_profile:
            return BusinessProfile.objects.filter(
                id=self.request.user.business_profile.id
            )
        return BusinessProfile.objects.none()

    @action(detail=True, methods=["post"])
    def toggle_subscription(self, request, pk=None):
        if not request.user.is_superuser:
            return Response(
                {
                    "error": (
                        "Solo el Super Administrador puede "
                        "suspender o activar perfiles."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        profile = self.get_object()
        profile.is_blocked = not profile.is_blocked
        profile.save()
        return Response(
            {
                "status": "Suscripción modificada exitosamente",
                "is_active": not profile.is_blocked,
            }
        )


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                {"status": "User created", "username": user.username},
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class AttendanceViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Attendance.objects.filter(
            user__business_profile=self.request.user.business_profile
        ).order_by("-date", "-id")

    def create(self, request, *args, **kwargs):
        action_type = request.data.get("action")
        user = request.user

        if action_type == "clock_in":
            if user.is_clocked_in:
                return Response(
                    {"error": "Ya tiene un turno activo"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            now = timezone.now()
            is_late = False
            bp = user.business_profile

            if bp and bp.standard_start_time and not user.is_exempt_from_lateness_alert:
                current_time = now.time()
                grace_limit = (
                    datetime.combine(now.date(), bp.standard_start_time)
                    + timedelta(minutes=10)
                ).time()
                if current_time > grace_limit:
                    is_late = True

            attendance = Attendance.objects.create(
                user=user, clock_in=now, is_late=is_late
            )
            user.is_clocked_in = True
            user.save()

            if is_late:
                AuditLog.objects.create(
                    user=user,
                    table_name="Attendance",
                    record_id=attendance.id,
                    action="TARDANZA",
                    justification=(
                        f"Entrada registrada a las {now.strftime('%H:%M:%S')}. "
                        f"(Estándar: {bp.standard_start_time.strftime('%H:%M')} "
                        f"+ 10m gracia)"
                    ),
                )
                hr_role = Role.objects.filter(
                    business_profile=bp, can_manage_hr=True
                ).first()
                admin_role = Role.objects.filter(
                    business_profile=bp, name__icontains="Admin"
                ).first()
                target = hr_role or admin_role
                ChatMessage.objects.create(
                    business_profile=bp,
                    sender=user.business_profile.users.filter(is_superuser=True).first()
                    or user,
                    target_role=target,
                    content=(
                        f"⚠️ [SISTEMA] El empleado {user.username} ha "
                        f"registrado su entrada con retraso a las "
                        f"{now.strftime('%H:%M')}."
                    ),
                    is_system_alert=True,
                )
            return Response(
                AttendanceSerializer(attendance).data, status=status.HTTP_201_CREATED
            )

        elif action_type == "clock_out":
            if not user.is_clocked_in:
                return Response(
                    {"error": "No tiene un turno activo"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            attendance = Attendance.objects.filter(
                user=user, clock_out__isnull=True
            ).first()
            if attendance:
                attendance.clock_out = timezone.now()
                delta = attendance.clock_out - attendance.clock_in
                attendance.computed_hours = delta.total_seconds() / 3600
                attendance.save()
            user.is_clocked_in = False
            user.save()
            return Response(
                AttendanceSerializer(attendance).data if attendance else {},
                status=status.HTTP_200_OK,
            )

        return Response(
            {"error": "Accion invalida"}, status=status.HTTP_400_BAD_REQUEST
        )


class VerifySupervisorView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(username=username, password=password)
        if (
            user
            and user.is_active
            and user.business_profile == request.user.business_profile
            and (user.is_superuser or (user.role and user.role.can_manage_hr))
        ):
            return Response({"status": "authorized", "supervisor": user.username})
        return Response({"status": "denied"}, status=status.HTTP_401_UNAUTHORIZED)


class AccountTypeViewSet(viewsets.ModelViewSet):
    serializer_class = AccountTypeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return AccountType.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class AccountViewSet(viewsets.ModelViewSet):
    serializer_class = AccountSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Account.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class JournalEntryViewSet(viewsets.ModelViewSet):
    serializer_class = JournalEntrySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            JournalEntry.objects.filter(
                business_profile=self.request.user.business_profile
            )
            .select_related("created_by")
            .prefetch_related("lines", "lines__account")
            .order_by("-entry_date", "-id")
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Product.objects.filter(
            business_profile=self.request.user.business_profile
        ).select_related("inventory_account", "cogs_account", "supplier", "responsible")

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class InventoryTransactionViewSet(viewsets.ModelViewSet):
    serializer_class = InventoryTransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            InventoryTransaction.objects.filter(
                business_profile=self.request.user.business_profile
            )
            .select_related("product", "created_by", "journal_entry")
            .order_by("-created_at")
        )

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            product = serializer.validated_data["product"]
            txn_type = serializer.validated_data["transaction_type"]
            qty = serializer.validated_data["quantity"]
            unit_cost = serializer.validated_data["unit_cost"]

            if txn_type == "PURCHASE":
                product.stock_quantity += qty
                product.save()
                InventoryLayer.objects.create(
                    business_profile=request.user.business_profile,
                    product=product,
                    quantity=qty,
                    unit_cost=unit_cost,
                )
            elif txn_type == "SALE":
                if product.stock_quantity < qty:
                    return Response(
                        {"error": "Insufficient stock"},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                product.stock_quantity -= qty
                product.save()
                remaining_qty_to_consume = qty
                total_cogs = 0
                layers = InventoryLayer.objects.filter(
                    product=product, quantity__gt=0
                ).order_by("created_at")
                for layer in layers:
                    if remaining_qty_to_consume <= 0:
                        break
                    consume = min(layer.quantity, remaining_qty_to_consume)
                    total_cogs += consume * layer.unit_cost
                    layer.quantity -= consume
                    layer.save()
                    remaining_qty_to_consume -= consume
                if product.inventory_account and product.cogs_account:
                    je = JournalEntry.objects.create(
                        business_profile=request.user.business_profile,
                        entry_date=date.today(),
                        reference=f"SALE-COGS-{product.id}",
                        description=f"COGS for {qty} of {product.name}",
                        created_by=request.user,
                    )
                    JournalEntryLine.objects.create(
                        journal_entry=je,
                        account=product.cogs_account,
                        debit=total_cogs,
                        credit=0,
                    )
                    JournalEntryLine.objects.create(
                        journal_entry=je,
                        account=product.inventory_account,
                        debit=0,
                        credit=total_cogs,
                    )
                    serializer.validated_data["journal_entry"] = je
            serializer.save(business_profile=request.user.business_profile)
            return Response(serializer.data, status=status.HTTP_201_CREATED)


class ExpenseCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseCategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ExpenseCategory.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Expense.objects.filter(
            business_profile=self.request.user.business_profile
        ).order_by("-expense_date")

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Customer.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class SupplierViewSet(viewsets.ModelViewSet):
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Supplier.objects.filter(
            business_profile=self.request.user.business_profile
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Invoice.objects.filter(business_profile=self.request.user.business_profile)
            .select_related("customer", "supplier", "created_by")
            .prefetch_related("lines")
            .order_by("-date", "-id")
        )

    def perform_create(self, serializer):
        serializer.save(business_profile=self.request.user.business_profile)


class GeneralLedgerView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        accounts = (
            Account.objects.filter(business_profile=request.user.business_profile)
            .select_related("account_type")
            .annotate(
                total_debit=Sum("lines__debit"), total_credit=Sum("lines__credit")
            )
        )
        data = []
        for account in accounts:
            debit = account.total_debit or 0
            credit = account.total_credit or 0
            data.append(
                {
                    "account_id": account.id,
                    "code": account.code,
                    "name": account.name,
                    "type": account.account_type.name,
                    "total_debit": debit,
                    "total_credit": credit,
                    "balance": debit - credit,
                }
            )
        return Response(data)


class SubsidiaryLedgerView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, account_id):
        try:
            account = Account.objects.get(
                id=account_id, business_profile=request.user.business_profile
            )
        except Account.DoesNotExist:
            return Response(
                {"error": "Account not found"}, status=status.HTTP_404_NOT_FOUND
            )
        lines = JournalEntryLine.objects.filter(account=account).order_by(
            "journal_entry__entry_date", "id"
        )
        history = []
        balance = 0
        for line in lines:
            balance += line.debit - line.credit
            history.append(
                {
                    "date": line.journal_entry.entry_date,
                    "reference": line.journal_entry.reference,
                    "description": line.description or line.journal_entry.description,
                    "debit": line.debit,
                    "credit": line.credit,
                    "running_balance": balance,
                }
            )
        return Response(
            {
                "account_code": account.code,
                "account_name": account.name,
                "transactions": history,
            }
        )


class DashboardKPIsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bp = request.user.business_profile
        cash = JournalEntryLine.objects.filter(
            journal_entry__business_profile=bp,
            account__account_type__name__icontains="Activo",
        ).aggregate(td=Sum("debit"), tc=Sum("credit"))
        cash_bal = (cash["td"] or 0) - (cash["tc"] or 0)
        receivables = (
            Invoice.objects.filter(
                business_profile=bp, invoice_type="SALE", status__in=["ISSUED"]
            ).aggregate(total=Sum("total_amount"))["total"]
            or 0
        )
        inv_val = (
            InventoryLayer.objects.filter(
                business_profile=bp, quantity__gt=0
            ).aggregate(total=Sum(F("quantity") * F("unit_cost")))["total"]
            or 0
        )
        payables = (
            Invoice.objects.filter(
                business_profile=bp, invoice_type="PURCHASE", status__in=["ISSUED"]
            ).aggregate(total=Sum("total_amount"))["total"]
            or 0
        )
        return Response(
            {
                "cash_equivalent": float(cash_bal),
                "accounts_receivable": float(receivables),
                "inventory_value": float(inv_val),
                "current_liabilities": float(payables),
            }
        )


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        from django.shortcuts import get_object_or_404

        bp = request.user.business_profile
        data = request.data
        items = data.get("items", [])
        total_amount = data.get("total_amount", 0)
        if not items:
            return Response(
                {"error": "No hay artículos en el carrito"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        customer_id = data.get("customer_id")
        customer = (
            get_object_or_404(Customer, id=customer_id, business_profile=bp)
            if customer_id
            else None
        )
        invoice = Invoice.objects.create(
            business_profile=bp,
            invoice_type="SALE",
            status="PAID",
            number=f"POS-{Invoice.objects.filter(business_profile=bp).count() + 1000}",
            date=date.today(),
            due_date=date.today(),
            customer=customer,
            total_amount=total_amount,
            created_by=request.user,
        )
        total_cogs = 0
        for item in items:
            product = get_object_or_404(
                Product, id=item["product_id"], business_profile=bp
            )
            qty = int(item["quantity"])
            price = float(item["price"])
            InvoiceLine.objects.create(
                invoice=invoice,
                product=product,
                description=product.name,
                quantity=qty,
                unit_price=price,
                subtotal=qty * price,
            )
            if product.item_type == "PRODUCT":
                if product.stock_quantity < qty:
                    return Response(
                        {"error": f"Stock insuficiente para {product.name}"},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                product.stock_quantity -= qty
                product.save()
                rem = qty
                batch_cogs = 0
                layers = InventoryLayer.objects.filter(
                    product=product, quantity__gt=0
                ).order_by("created_at")
                for layer in layers:
                    if rem <= 0:
                        break
                    consume = min(layer.quantity, rem)
                    batch_cogs += consume * layer.unit_cost
                    layer.quantity -= consume
                    layer.save()
                    rem -= consume
                total_cogs += batch_cogs
                InventoryTransaction.objects.create(
                    business_profile=bp,
                    product=product,
                    transaction_type="SALE",
                    quantity=-qty,
                    unit_cost=(batch_cogs / qty) if qty > 0 else 0,
                    total_cost=-batch_cogs,
                    created_by=request.user,
                )
        inv_acc = Account.objects.filter(code="1101", business_profile=bp).first()
        cogs_acc = Account.objects.filter(code="5101", business_profile=bp).first()
        cash_acc = Account.objects.filter(code="1001", business_profile=bp).first()
        sales_acc = Account.objects.filter(code="4101", business_profile=bp).first()
        if cash_acc and sales_acc:
            je = JournalEntry.objects.create(
                business_profile=bp,
                entry_date=date.today(),
                reference=invoice.number,
                description=f"Venta POS {invoice.number}",
                created_by=request.user,
            )
            JournalEntryLine.objects.create(
                journal_entry=je, account=cash_acc, debit=total_amount, credit=0
            )
            JournalEntryLine.objects.create(
                journal_entry=je, account=sales_acc, debit=0, credit=total_amount
            )
            if total_cogs > 0 and inv_acc and cogs_acc:
                je_c = JournalEntry.objects.create(
                    business_profile=bp,
                    entry_date=date.today(),
                    reference=f"COGS-{invoice.number}",
                    description=f"Costo de Venta POS {invoice.number}",
                    created_by=request.user,
                )
                JournalEntryLine.objects.create(
                    journal_entry=je_c, account=cogs_acc, debit=total_cogs, credit=0
                )
                JournalEntryLine.objects.create(
                    journal_entry=je_c, account=inv_acc, debit=0, credit=total_cogs
                )
        return Response(
            {"message": "Facturación exitosa", "invoice_number": invoice.number},
            status=status.HTTP_201_CREATED,
        )


class AuditLogViewSet(viewsets.ModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            AuditLog.objects.filter(
                user__business_profile=self.request.user.business_profile
            )
            .select_related("user")
            .order_by("-created_at")
        )


class CalendarEventViewSet(viewsets.ModelViewSet):
    serializer_class = CalendarEventSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CalendarEvent.objects.filter(
            business_profile=self.request.user.business_profile
        ).order_by("-date")

    def perform_create(self, serializer):
        serializer.save(
            business_profile=self.request.user.business_profile,
            created_by=self.request.user,
        )


class ProjectTaskViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectTaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            ProjectTask.objects.filter(
                business_profile=self.request.user.business_profile
            )
            .select_related("assigned_to", "created_by")
            .order_by("-created_at")
        )

    def perform_create(self, serializer):
        serializer.save(
            business_profile=self.request.user.business_profile,
            created_by=self.request.user,
        )


class ChatMessageViewSet(viewsets.ModelViewSet):
    serializer_class = ChatMessageSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = ChatMessage.objects.filter(
            business_profile=self.request.user.business_profile
        )
        user = self.request.user
        if not (user.is_superuser or (user.role and user.role.can_manage_users)):
            qs = qs.filter(
                Q(target_role__isnull=True) | Q(target_role=user.role) | Q(sender=user)
            )
        return qs.select_related("sender", "target_role").order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(
            business_profile=self.request.user.business_profile,
            sender=self.request.user,
        )
