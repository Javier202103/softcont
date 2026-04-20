from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView,
    RoleViewSet,
    UserViewSet,
    AttendanceViewSet,
    VerifySupervisorView,
    RegisterView,
    MeView,
    BusinessProfileViewSet,
    AccountTypeViewSet,
    AccountViewSet,
    JournalEntryViewSet,
    ProductViewSet,
    InventoryTransactionViewSet,
    ExpenseCategoryViewSet,
    ExpenseViewSet,
    CustomerViewSet,
    SupplierViewSet,
    InvoiceViewSet,
    AuditLogViewSet,
    GeneralLedgerView,
    SubsidiaryLedgerView,
    DashboardKPIsView,
    CheckoutView,
    EconomicLoanPlanViewSet,
    EconomicProjectViewSet,
    CalendarEventViewSet,
    ProjectTaskViewSet,
    ChatMessageViewSet,
)

router = DefaultRouter()
router.register(
    r"business-profiles", BusinessProfileViewSet, basename="business-profile"
)
router.register(r"roles", RoleViewSet, basename="role")
router.register(r"users", UserViewSet, basename="user")
router.register(r"attendance", AttendanceViewSet, basename="attendance")
router.register(r"account-types", AccountTypeViewSet, basename="account-type")
router.register(r"accounts", AccountViewSet, basename="account")
router.register(r"journal-entries", JournalEntryViewSet, basename="journal-entry")
router.register(r"products", ProductViewSet, basename="product")
router.register(
    r"inventory-transactions",
    InventoryTransactionViewSet,
    basename="inventory-transaction",
)
router.register(
    r"expense-categories", ExpenseCategoryViewSet, basename="expense-category"
)
router.register(r"expenses", ExpenseViewSet, basename="expense")
router.register(r"customers", CustomerViewSet, basename="customer")
router.register(r"suppliers", SupplierViewSet, basename="supplier")
router.register(r"invoices", InvoiceViewSet, basename="invoice")
router.register(r"audit-logs", AuditLogViewSet, basename="audit-log")
router.register(
    r"economic-loan-plans", EconomicLoanPlanViewSet, basename="economic-loan-plan"
)
router.register(
    r"economic-projects", EconomicProjectViewSet, basename="economic-project"
)
router.register(r"calendar-events", CalendarEventViewSet, basename="calendar-event")
router.register(r"project-tasks", ProjectTaskViewSet, basename="project-task")
router.register(r"chat-messages", ChatMessageViewSet, basename="chat-message")

urlpatterns = [
    path("auth/token/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/me/", MeView.as_view(), name="me"),
    path(
        "auth/verify-supervisor/",
        VerifySupervisorView.as_view(),
        name="verify_supervisor",
    ),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("reports/general-ledger/", GeneralLedgerView.as_view(), name="general_ledger"),
    path(
        "reports/subsidiary-ledger/<int:account_id>/",
        SubsidiaryLedgerView.as_view(),
        name="subsidiary_ledger",
    ),
    path("reports/dashboard-kpis/", DashboardKPIsView.as_view(), name="dashboard_kpis"),
    path("", include(router.urls)),
]
