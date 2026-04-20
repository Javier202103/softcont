from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator


class BusinessProfile(models.Model):
    BUSINESS_TYPES = [
        ("HOSPITAL", "Hospital / Salud"),
        ("RETAIL", "Comercio / Detal"),
        ("SERVICES", "Servicios Profesionales"),
        ("MANUFACTURING", "Industria / Manufactura"),
        ("TECH", "Tecnología / Software"),
        ("EDUCATION", "Educación / Academias"),
        ("RESTAURANT", "Gastronomía / Restaurantes"),
        ("TRANSPORT", "Logística / Transporte"),
        ("CONSTRUCTION", "Construcción / Ingeniería"),
        ("OTHER", "Otros Negocios"),
    ]
    legal_name = models.CharField(max_length=255)
    business_type = models.CharField(
        max_length=255, choices=BUSINESS_TYPES, default="OTHER"
    )
    onboarding_completed = models.BooleanField(default=False)
    is_blocked = models.BooleanField(default=False)
    block_reason = models.TextField(blank=True)

    # Currency Settings
    local_currency = models.CharField(max_length=10, default="VES")
    local_currency_symbol = models.CharField(max_length=10, default="Bs.")
    foreign_currency = models.CharField(max_length=10, default="USD")
    exchange_rate = models.DecimalField(max_digits=15, decimal_places=2, default=1.0)
    exchange_rate_date = models.DateField(null=True, blank=True)

    # Billing / SaaS
    PAYMENT_STATUS = [
        ("PAID", "Pagado"),
        ("PENDING", "Pendiente"),
        ("OVERDUE", "Vencido"),
        ("SUSPENDED", "Suspendido"),
    ]
    payment_status = models.CharField(
        max_length=20, choices=PAYMENT_STATUS, default="PENDING"
    )
    last_payment_date = models.DateField(null=True, blank=True)
    next_payment_due = models.DateField(null=True, blank=True)

    tax_id = models.CharField(
        max_length=50,
        blank=True,
        validators=[
            RegexValidator(
                r"^[0-9-]+$", "El RIF solo puede contener números y guiones."
            )
        ],
    )
    phone_number = models.CharField(max_length=50, blank=True)
    country = models.CharField(max_length=100, blank=True)
    legal_address = models.TextField(blank=True)

    # HR Configuration
    standard_start_time = models.TimeField(default="08:00")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.legal_name


class Role(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="roles",
    )
    name = models.CharField(max_length=50)
    can_delete = models.BooleanField(default=False)
    can_manage_users = models.BooleanField(default=False)
    can_view_reports = models.BooleanField(default=False)
    can_enter_data = models.BooleanField(default=True)
    can_sell = models.BooleanField(default=True)
    can_manage_inventory = models.BooleanField(default=True)
    can_view_accounting = models.BooleanField(default=False)
    can_manage_hr = models.BooleanField(default=False)

    def __str__(self):
        return self.name


class User(AbstractUser):
    role = models.ForeignKey(Role, on_delete=models.SET_NULL, null=True, blank=True)
    business_profile = models.ForeignKey(
        BusinessProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )
    employee_id = models.CharField(max_length=20, unique=True, null=True, blank=True)
    position = models.CharField(max_length=100, blank=True)
    photo = models.ImageField(upload_to="employees/", null=True, blank=True)
    base_salary = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    is_clocked_in = models.BooleanField(default=False)

    # SaaS / Security Fields
    is_super_admin = models.BooleanField(
        default=False, help_text="Super Admin - acceso a todas las empresas"
    )
    is_exempt_from_lateness_alert = models.BooleanField(default=False)
    is_blocked = models.BooleanField(default=False)
    block_reason = models.TextField(blank=True)
    blocked_at = models.DateTimeField(null=True, blank=True)


class Attendance(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="attendances")
    date = models.DateField(auto_now_add=True)
    clock_in = models.DateTimeField(null=True, blank=True)
    clock_out = models.DateTimeField(null=True, blank=True)
    computed_hours = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    is_late = models.BooleanField(default=False)

    class Meta:
        ordering = ["-date", "-clock_in"]


class AuditLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="audit_logs")
    table_name = models.CharField(max_length=100)
    record_id = models.IntegerField()
    action = models.CharField(max_length=100)  # e.g. CREATE, UPDATE, DELETE, TARDANZA
    justification = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


# --- ACCOUNTING MODULE ---


class AccountType(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(
        max_length=50
    )  # e.g. Activo, Pasivo, Patrimonio, Ingreso, Egreso

    def __str__(self):
        return self.name


class Account(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    account_type = models.ForeignKey(AccountType, on_delete=models.CASCADE)
    code = models.CharField(max_length=20)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.code} - {self.name}"


class JournalEntry(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    entry_date = models.DateField()
    reference = models.CharField(max_length=100, blank=True)
    description = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.entry_date} - {self.reference}"


class JournalEntryLine(models.Model):
    journal_entry = models.ForeignKey(
        JournalEntry, related_name="lines", on_delete=models.CASCADE
    )
    account = models.ForeignKey(Account, related_name="lines", on_delete=models.CASCADE)
    debit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    credit = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    description = models.CharField(max_length=200, blank=True)


# --- CRM & INVENTORY ---


class Customer(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(max_length=200)
    tax_id = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Supplier(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(max_length=200)
    tax_id = models.CharField(max_length=50, blank=True)
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    payable_account = models.ForeignKey(
        Account, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    ITEM_TYPES = [
        ("PRODUCT", "Producto (Inventariable)"),
        ("SERVICE", "Servicio (No inventariable)"),
    ]
    item_type = models.CharField(max_length=10, choices=ITEM_TYPES, default="PRODUCT")
    sku = models.CharField(max_length=50, blank=True)
    barcode = models.CharField(max_length=100, blank=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True)
    brand = models.CharField(max_length=100, blank=True)
    internal_price = models.DecimalField(
        max_digits=15, decimal_places=2
    )  # Selling price
    stock_quantity = models.IntegerField(default=0)
    min_stock_alert = models.IntegerField(default=10)

    image = models.ImageField(upload_to="products/", null=True, blank=True)
    responsible = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="managed_products",
    )
    supplier = models.ForeignKey(
        Supplier, on_delete=models.SET_NULL, null=True, blank=True
    )
    purchase_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)

    inventory_account = models.ForeignKey(
        Account, related_name="inventory_products", on_delete=models.SET_NULL, null=True
    )
    cogs_account = models.ForeignKey(
        Account, related_name="cogs_products", on_delete=models.SET_NULL, null=True
    )

    def __str__(self):
        return self.name


class InventoryLayer(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField()  # remaining quantity in this batch
    unit_cost = models.DecimalField(max_digits=15, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)


class InventoryTransaction(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    TRANSACTION_TYPES = [
        ("PURCHASE", "Purchase"),
        ("SALE", "Sale"),
        ("ADJUSTMENT", "Adjustment"),
    ]
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPES)
    quantity = models.IntegerField()
    unit_cost = models.DecimalField(max_digits=15, decimal_places=2)
    total_cost = models.DecimalField(max_digits=15, decimal_places=2)
    journal_entry = models.ForeignKey(
        JournalEntry, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Invoice(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    INVOICE_TYPES = [
        ("SALE", "Venta (Cuenta por Cobrar)"),
        ("PURCHASE", "Compra (Cuenta por Pagar)"),
    ]
    STATUS_CHOICES = [
        ("DRAFT", "Borrador"),
        ("ISSUED", "Emitida (Pendiente)"),
        ("PAID", "Pagada"),
        ("CANCELLED", "Anulada"),
    ]
    invoice_type = models.CharField(max_length=20, choices=INVOICE_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="DRAFT")
    number = models.CharField(max_length=50)
    date = models.DateField()
    due_date = models.DateField()

    customer = models.ForeignKey(
        Customer, on_delete=models.SET_NULL, null=True, blank=True
    )
    supplier = models.ForeignKey(
        Supplier, on_delete=models.SET_NULL, null=True, blank=True
    )

    total_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    journal_entry = models.ForeignKey(
        JournalEntry, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.invoice_type} - {self.number}"


class InvoiceLine(models.Model):
    invoice = models.ForeignKey(Invoice, related_name="lines", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    description = models.CharField(max_length=200)
    quantity = models.IntegerField()
    unit_price = models.DecimalField(max_digits=15, decimal_places=2)
    subtotal = models.DecimalField(max_digits=15, decimal_places=2)


class ExpenseCategory(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(max_length=100)
    expense_account = models.ForeignKey(Account, on_delete=models.SET_NULL, null=True)

    def __str__(self):
        return self.name


class Expense(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    expense_date = models.DateField()
    category = models.ForeignKey(ExpenseCategory, on_delete=models.SET_NULL, null=True)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    description = models.TextField()
    receipt_url = models.CharField(max_length=255, blank=True)
    journal_entry = models.ForeignKey(
        JournalEntry, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)


class EconomicLoanPlan(models.Model):
    AMORTIZATION_TYPES = [
        ("FRENCH", "Sistema Francés (Cuota Fija)"),
        ("AMERICAN", "Sistema Americano (Solo Interés)"),
        ("CONSTANT", "Abono Constante a Capital"),
    ]
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    annual_rate = models.DecimalField(max_digits=5, decimal_places=2)
    term_months = models.IntegerField()
    amortization_type = models.CharField(
        max_length=20, choices=AMORTIZATION_TYPES, default="FRENCH"
    )
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.amount}"


class AmortizationLine(models.Model):
    loan_plan = models.ForeignKey(
        EconomicLoanPlan, related_name="schedule", on_delete=models.CASCADE
    )
    period = models.IntegerField()
    payment = models.DecimalField(max_digits=15, decimal_places=2)
    interest = models.DecimalField(max_digits=15, decimal_places=2)
    principal = models.DecimalField(max_digits=15, decimal_places=2)
    balance = models.DecimalField(max_digits=15, decimal_places=2)


class EconomicProject(models.Model):
    business_profile = models.ForeignKey(
        BusinessProfile, on_delete=models.CASCADE, null=True, blank=True
    )
    name = models.CharField(max_length=200)
    initial_investment = models.DecimalField(max_digits=15, decimal_places=2)
    discount_rate = models.DecimalField(max_digits=5, decimal_places=2)
    cash_flows_json = models.TextField(help_text="Lista de flujos en formato JSON")
    calculated_npv = models.DecimalField(
        max_digits=15, decimal_places=2, null=True, blank=True
    )
    calculated_irr = models.DecimalField(
        max_digits=15, decimal_places=2, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)


# --- COLLABORATIVE & HR EXPANSION ---


class CalendarEvent(models.Model):
    business_profile = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    date = models.DateField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    is_global = models.BooleanField(
        default=False, help_text="Si es true, será visible para toda la empresa"
    )
    created_at = models.DateTimeField(auto_now_add=True)


class ProjectTask(models.Model):
    STATUS_CHOICES = [
        ("TODO", "Por Hacer"),
        ("IN_PROGRESS", "En Progreso"),
        ("DONE", "Completado"),
    ]
    business_profile = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="TODO")
    due_date = models.DateField(null=True, blank=True)
    assigned_to = models.ForeignKey(
        User,
        related_name="assigned_tasks",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    created_by = models.ForeignKey(
        User, related_name="created_tasks", on_delete=models.SET_NULL, null=True
    )
    created_at = models.DateTimeField(auto_now_add=True)


class ChatMessage(models.Model):
    business_profile = models.ForeignKey(BusinessProfile, on_delete=models.CASCADE)
    sender = models.ForeignKey(User, on_delete=models.CASCADE)
    target_role = models.ForeignKey(
        "Role",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text="Si es nulo, es mensaje global a toda la empresa",
    )
    content = models.TextField()
    is_system_alert = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
