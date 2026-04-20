from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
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
)

# Registering models with customized views for an ERP feel


@admin.register(BusinessProfile)
class BusinessProfileAdmin(admin.ModelAdmin):
    list_display = (
        "legal_name",
        "business_type",
        "local_currency",
        "onboarding_completed",
        "created_at",
    )
    list_filter = ("business_type", "onboarding_completed")
    search_fields = ("legal_name", "tax_id")


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "can_delete",
        "can_manage_users",
        "can_view_reports",
        "can_enter_data",
    )


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (
            "ERP Role Configuration",
            {
                "fields": (
                    "role",
                    "business_profile",
                    "employee_id",
                    "position",
                    "base_salary",
                    "is_clocked_in",
                )
            },
        ),
    )
    list_display = (
        "username",
        "email",
        "is_staff",
        "role",
        "business_profile",
        "is_clocked_in",
    )


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ("user", "date", "clock_in", "clock_out", "computed_hours")
    list_filter = ("date",)
    search_fields = ("user__username",)


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("user", "table_name", "action", "created_at")
    list_filter = ("table_name", "action", "created_at")
    search_fields = ("user__username", "table_name", "justification")

    # Prevent manual modification/deletion of audit logs
    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(AccountType)
class AccountTypeAdmin(admin.ModelAdmin):
    list_display = ("name",)


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ("code", "name", "account_type", "is_active")
    list_filter = ("account_type", "is_active")
    search_fields = ("code", "name")


class JournalEntryLineInline(admin.TabularInline):
    model = JournalEntryLine
    extra = 2


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    list_display = ("entry_date", "reference", "created_by", "created_at")
    inlines = [JournalEntryLineInline]
    date_hierarchy = "entry_date"


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "internal_price", "stock_quantity")
    search_fields = ("sku", "name")


@admin.register(InventoryLayer)
class InventoryLayerAdmin(admin.ModelAdmin):
    list_display = ("product", "quantity", "unit_cost", "created_at")
    list_filter = ("product",)


@admin.register(InventoryTransaction)
class InventoryTransactionAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "transaction_type",
        "quantity",
        "total_cost",
        "created_at",
    )
    list_filter = ("transaction_type",)
    date_hierarchy = "created_at"


@admin.register(ExpenseCategory)
class ExpenseCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "expense_account")


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ("expense_date", "category", "amount", "created_by")
    list_filter = ("category",)
    date_hierarchy = "expense_date"


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("name", "tax_id", "email", "phone")
    search_fields = ("name", "tax_id")


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ("name", "tax_id", "email", "phone")
    search_fields = ("name", "tax_id")


class InvoiceLineInline(admin.TabularInline):
    model = InvoiceLine
    extra = 1


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = (
        "number",
        "invoice_type",
        "status",
        "date",
        "customer",
        "supplier",
        "total_amount",
    )
    list_filter = ("invoice_type", "status", "date")
    search_fields = ("number", "customer__name", "supplier__name")
    inlines = [InvoiceLineInline]
    date_hierarchy = "date"
