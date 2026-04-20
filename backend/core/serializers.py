from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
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
    InventoryTransaction,
    ExpenseCategory,
    Expense,
    Customer,
    Supplier,
    Invoice,
    InvoiceLine,
    EconomicLoanPlan,
    AmortizationLine,
    EconomicProject,
    CalendarEvent,
    ProjectTask,
    ChatMessage,
)


class AmortizationLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = AmortizationLine
        fields = "__all__"


class EconomicLoanPlanSerializer(serializers.ModelSerializer):
    schedule = AmortizationLineSerializer(many=True, read_only=True)

    class Meta:
        model = EconomicLoanPlan
        fields = "__all__"


class EconomicProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = EconomicProject
        fields = "__all__"


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        if self.user.is_superuser:
            return data
        if self.user.business_profile and self.user.business_profile.is_blocked:
            from rest_framework.exceptions import AuthenticationFailed

            raise AuthenticationFailed(
                "Acceso Bloqueado: Su suscripción empresarial se encuentra suspendida."
            )
        return data

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        if user.role:
            token["role"] = user.role.name
            token["role_id"] = user.role.id
            token["can_sell"] = user.role.can_sell
            token["can_manage_inventory"] = user.role.can_manage_inventory
            token["can_view_accounting"] = user.role.can_view_accounting
            token["can_manage_hr"] = user.role.can_manage_hr
        return token


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = "__all__"


class UserSerializer(serializers.ModelSerializer):
    role = RoleSerializer(read_only=True)
    role_name = serializers.SerializerMethodField()
    company_name = serializers.CharField(
        source="business_profile.legal_name", read_only=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "role_name",
            "company_name",
            "business_profile",
            "is_active",
            "employee_id",
            "position",
            "base_salary",
            "is_clocked_in",
            "is_exempt_from_lateness_alert",
            "is_superuser",
            "is_super_admin",
            "photo",
            "password",
        ]
        extra_kwargs = {"password": {"write_only": True, "required": False}}

    def get_role_name(self, obj):
        return obj.role.name if obj.role else "Sin Rol"


class BusinessProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessProfile
        fields = [
            "id",
            "legal_name",
            "business_type",
            "onboarding_completed",
            "local_currency",
            "foreign_currency",
            "is_blocked",
            "tax_id",
            "phone_number",
            "country",
            "legal_address",
            "standard_start_time",
            "created_at",
        ]


class RegistrationSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    company_name = serializers.CharField()
    country = serializers.CharField()
    phone_number = serializers.CharField()

    def create(self, validated_data):
        from django.db import transaction

        with transaction.atomic():
            business = BusinessProfile.objects.create(
                legal_name=validated_data["company_name"],
                country=validated_data["country"],
                phone_number=validated_data["phone_number"],
            )
            user = User.objects.create_user(
                username=validated_data["username"],
                email=validated_data["email"],
                password=validated_data["password"],
                first_name=validated_data["first_name"],
                last_name=validated_data["last_name"],
                business_profile=business,
            )
            role, _ = Role.objects.get_or_create(
                name="Super Usuario",
                defaults={
                    "can_delete": True,
                    "can_manage_users": True,
                    "can_view_reports": True,
                    "can_enter_data": True,
                    "can_sell": True,
                    "can_manage_inventory": True,
                    "can_view_accounting": True,
                    "can_manage_hr": True,
                },
            )
            user.role = role
            user.save()
            return user


class AttendanceSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Attendance
        fields = "__all__"


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "user",
            "user_name",
            "table_name",
            "record_id",
            "action",
            "justification",
            "created_at",
        ]


class AccountTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = AccountType
        fields = "__all__"


class AccountSerializer(serializers.ModelSerializer):
    account_type_name = serializers.CharField(
        source="account_type.name", read_only=True
    )

    class Meta:
        model = Account
        fields = "__all__"


class JournalEntryLineSerializer(serializers.ModelSerializer):
    account_name = serializers.CharField(source="account.name", read_only=True)
    account_code = serializers.CharField(source="account.code", read_only=True)

    class Meta:
        model = JournalEntryLine
        fields = [
            "id",
            "account",
            "account_name",
            "account_code",
            "debit",
            "credit",
            "description",
        ]


class JournalEntrySerializer(serializers.ModelSerializer):
    lines = JournalEntryLineSerializer(many=True)
    creator_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = JournalEntry
        fields = [
            "id",
            "entry_date",
            "reference",
            "description",
            "created_by",
            "creator_name",
            "created_at",
            "lines",
        ]

    def create(self, validated_data):
        lines_data = validated_data.pop("lines")
        entry = JournalEntry.objects.create(**validated_data)
        for line_data in lines_data:
            JournalEntryLine.objects.create(journal_entry=entry, **line_data)
        return entry


class ProductSerializer(serializers.ModelSerializer):
    responsible_name = serializers.CharField(
        source="responsible.username", read_only=True
    )
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)

    class Meta:
        model = Product
        fields = "__all__"
        read_only_fields = ["business_profile"]


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = "__all__"


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = "__all__"


class InvoiceLineSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = InvoiceLine
        fields = [
            "id",
            "product",
            "product_name",
            "description",
            "quantity",
            "unit_price",
            "subtotal",
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    lines = InvoiceLineSerializer(many=True)
    customer_name = serializers.CharField(source="customer.name", read_only=True)
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)
    creator_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Invoice
        fields = [
            "id",
            "invoice_type",
            "status",
            "number",
            "date",
            "due_date",
            "customer",
            "customer_name",
            "supplier",
            "supplier_name",
            "total_amount",
            "journal_entry",
            "created_by",
            "creator_name",
            "created_at",
            "lines",
        ]

    def create(self, validated_data):
        lines_data = validated_data.pop("lines")
        invoice = Invoice.objects.create(**validated_data)
        for line_data in lines_data:
            InvoiceLine.objects.create(invoice=invoice, **line_data)
        return invoice


class InventoryTransactionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    creator_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = InventoryTransaction
        fields = "__all__"
        read_only_fields = ["business_profile", "created_by"]


class ExpenseCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ExpenseCategory
        fields = "__all__"


class ExpenseSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Expense
        fields = "__all__"
        read_only_fields = ["business_profile", "created_by"]


class CalendarEventSerializer(serializers.ModelSerializer):
    creator_name = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = CalendarEvent
        fields = "__all__"
        read_only_fields = ["business_profile", "created_by"]


class ProjectTaskSerializer(serializers.ModelSerializer):
    creator_name = serializers.CharField(source="created_by.username", read_only=True)
    assignee_name = serializers.CharField(
        source="assigned_to.username", read_only=True, default=None
    )

    class Meta:
        model = ProjectTask
        fields = "__all__"
        read_only_fields = ["business_profile", "created_by"]


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.username", read_only=True)
    sender_role = serializers.CharField(
        source="sender.role.name", read_only=True, default=None
    )
    target_role_name = serializers.CharField(
        source="target_role.name", read_only=True, default=None
    )

    class Meta:
        model = ChatMessage
        fields = "__all__"
        read_only_fields = ["business_profile", "sender"]
