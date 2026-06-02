# DanpheEMR (HMS) → Kotlin Multiplatform (KMP) + Compose Multiplatform Migration Plan

## Project Analysis Summary

**Original Project:** DanpheEMR - Hospital Management System (HMS)
- **Backend:** .NET Core 2.x / C# (ASP.NET Core)
- **Frontend:** Angular 7.1.0 (TypeScript)
- **Database:** SQL Server (DanpheAdmin + DanpheEMR)
- **Architecture:** REST API, N-tier with Controllers → Services → DAL
- **Auth:** JWT Bearer Token + Session Management + RBAC

## Technology Stack (KMP Target)

| Layer | Technology |
|-------|-----------|
| UI | **Compose Multiplatform** (Shared across Android/iOS/Web) |
| Backend Shared | **Ktor Client** (HTTP) + **Kotlinx Serialization** (JSON) |
| State Management | **Kotlin Coroutines + Flow** + **ViewModel pattern** |
| Local Storage | **SQLDelight** (Multiplatform SQLite) |
| DI | **Koin** (Multiplatform) |
| Navigation | **Compose Navigation** / Voyager |
| Date/Time | **Kotlinx-datetime** |
| Platform | Android, iOS, Web (Compose for Web / Kotlin/JS) |
| Authentication | **Ktor Client** JWT interceptor |

## Architecture Overview (KMP)

```
┌──────────────────────────────────────────────────────────────────────┐
│                        SHARED MODULE                                 │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    commonMain                                 │   │
│  │  ┌────────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐ │   │
│  │  │   Data     │  │  Domain  │  │  Shared  │  │  DI/Koin   │ │   │
│  │  │  (DTOs,    │  │ (Models, │  │ Services │  │  Module   │ │   │
│  │  │  API, DB)  │  │  Repos)  │  │          │  │            │ │   │
│  │  └────────────┘  └──────────┘  └──────────┘  └────────────┘ │   │
│  └──────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    composeMain (Compose UI)                    │   │
│  │  ┌────────────┐  ┌──────────┐  ┌───────────────┐           │   │
│  │  │  Screens   │  │Components│  │ Navigation    │           │   │
│  │  │ (per mod.) │  │ (Shared) │  │ (Voyager)     │           │   │
│  │  └────────────┘  └──────────┘  └───────────────┘           │   │
│  └──────────────────────────────────────────────────────────────┘   │
├──────────────────┬──────────────────┬──────────────────────────────┤
│   androidMain    │    iosMain       │        wasmJsMain            │
│                  │                  │   (Compose for Web)          │
└──────────────────┴──────────────────┴──────────────────────────────┘
```

## Module Breakdown (Original → KMP)

### Phase 1: Foundation & Core Infrastructure

#### 1. Project Setup
- [ ] Create KMP project structure with Compose Multiplatform
- [ ] Configure Gradle with multiplatform plugins
- [ ] Setup Ktor client for HTTP communication
- [ ] Setup Kotlinx Serialization
- [ ] Setup Koin for DI
- [ ] Setup SQLDelight for local caching
- [ ] Setup Voyager/Compose Navigation

#### 2. Shared Data Layer (Port of DanpheEMR.ServerModel)
- [ ] City/Codes models: `Country`, `CountrySubDivision`, `Municipality`
- [ ] Patient models: `Patient`, `PatientMemberShip`, `Address`, `Guarantor`, `Insurance`
- [ ] Appointment models: `Appointment`, `Visit`, `VisitBillItemReq`
- [ ] Billing models: `BillItemReq`, `BillingTransaction`, `BillingDeposit`, `BillingCounter`
- [ ] Clinical models: `ClinicalDiagnosis`, `Medication`, `Vitals`, `LabOrders`
- [ ] Employee models: `Employee`, `EmployeeProfile`
- [ ] Master models: `ServiceDepartment`, `ICD10`, `Department`
- [ ] Pharmacy models: `PHRM_Medicine`, `PHRM_Invoice`, `PHRM_Supplier`
- [ ] Inventory models: `InventoryItem`, `PurchaseOrder`, `GoodsReceipt`
- [ ] Security models: `User`, `Role`, `Permission`, `DanpheRoute`
- [ ] Core/Parameter models: `Parameter`, `LookUp`, `DynamicTemplate`
- [ ] Accounting models: `Ledger`, `Voucher`, `FiscalYear`
- [ ] All other module models (Lab, Radiology, ADT, OT, Emergency, etc.)

#### 3. Shared API Layer (Port of Controllers)
- [ ] Ktor API client setup with JWT interceptor
- [ ] Base API service pattern
- [ ] Patient API services
- [ ] Appointment/Visit API services
- [ ] Billing API services
- [ ] Clinical API services
- [ ] Lab API services
- [ ] Radiology API services
- [ ] Pharmacy API services
- [ ] Inventory API services
- [ ] Security/Auth API services
- [ ] All other module API services

#### 4. Shared Repository Layer
- [ ] Repository pattern for each module
- [ ] Caching strategy (SQLDelight + in-memory)
- [ ] Data synchronization logic

#### 5. Security/Auth (Port of DanpheEMR.Security)
- [ ] JWT token management
- [ ] RBAC implementation
- [ ] User session management
- [ ] Permission checking service
- [ ] Login/Logout flows

### Phase 2: UI Components (Port of Angular SharedModule)

#### 6. Compose Shared UI Components
- [ ] **DanpheGrid** → `ComposeDataTable` - Sortable, filterable data grid
- [ ] **DanpheDatePicker** → `ComposeDatePicker` with AD/BS calendar support
- [ ] **DanpheAutoComplete** → `ComposeAutoComplete` search field
- [ ] **DanpheMultiSelect** → `ComposeMultiSelect` dropdown
- [ ] **MessageBox** → `ComposeDialog` - Success/Error/Warning/Confirm dialogs
- [ ] **LoadingSpinner** → `ComposeLoader` - Loading overlay
- [ ] **Pagination** → `ComposePagination` component
- [ ] **Print Service** → Platform-specific print handling
- [ ] **Barcode/QR Code** → QR code generation & scanning
- [ ] **Calendar** → English + Nepali calendar views
- [ ] **Date Range Select** → `ComposeDateRangePicker`
- [ ] **Confirmation Dialog** → `ComposeConfirmDialog`
- [ ] **Patient Stickers** → Print sticker layouts
- [ ] **Image Cropper** → Photo capture & crop
- [ ] **File Upload** → Multiplatform file upload component

### Phase 3: Feature Modules (Screens)

#### 7. Authentication & Security
- [ ] Login Screen
- [ ] Forgot/Change Password
- [ ] Role-based Navigation Drawer
- [ ] Unauthorized Access Screen

#### 8. Dashboard Module
- [ ] Main dashboard with summary widgets
- [ ] Doctor's dashboard
- [ ] Patient dashboard
- [ ] Billing dashboard
- [ ] Pharmacy dashboard
- [ ] Admin dashboard

#### 9. Patient Management Module
- [ ] Patient Registration/Creation form
- [ ] Patient Search/List with filters
- [ ] Patient Details/Summary view
- [ ] Patient History
- [ ] Patient Health Card
- [ ] Duplicate Warning Detection
- [ ] Membership/Scheme selection
- [ ] Profile Picture management

#### 10. Appointment/Scheduling Module
- [ ] Appointment creation & management
- [ ] Visit tracking (OP/IP/ER)
- [ ] Doctor scheduling view
- [ ] Queue management
- [ ] Calendar-based scheduling

#### 11. Billing Module
- [ ] OP Billing (outpatient)
- [ ] IP Billing (inpatient)
- [ ] Deposit management
- [ ] Bill returns/cancellations
- [ ] Insurance billing
- [ ] Settlement/Receipt printing
- [ ] Discount management
- [ ] Price category management
- [ ] Scheme-based billing (SSF, Medicare, etc.)

#### 12. Clinical Module
- [ ] Clinical notes/observations
- [ ] Diagnosis (ICD-10 coding)
- [ ] Medication orders
- [ ] Vitals monitoring
- [ ] Lab order requests
- [ ] Visit summary
- [ ] Scanned documents

#### 13. Lab Module
- [ ] Lab test management
- [ ] Lab requisition & sample collection
- [ ] Result entry & reporting
- [ ] Report generation & export
- [ ] LIS integration
- [ ] IMU (Intensive Monitoring Unit)

#### 14. Radiology Module
- [ ] Imaging order management
- [ ] DICOM viewer integration
- [ ] Report generation
- [ ] Image upload & management

#### 15. Pharmacy Module
- [ ] Medicine master management
- [ ] Purchase order & GRN
- [ ] Sales & billing
- [ ] Stock management
- [ ] Supplier management
- [ ] Returns management
- [ ] Expiry tracking

#### 16. Inventory Module
- [ ] Item master management
- [ ] Purchase order processing
- [ ] Goods receipt & GRN
- [ ] Stock management (substore)
- [ ] Vendor management
- [ ] Reports & analytics
- [ ] Donation tracking

#### 17. ADT (Admission/Discharge/Transfer) Module
- [ ] Patient admission workflow
- [ ] Bed management
- [ ] Ward management
- [ ] Discharge process
- [ ] Transfer management
- [ ] Discharge summary

#### 18. Nursing Module
- [ ] Nursing assessment
- [ ] Care plan management
- [ ] Intake/Output tracking
- [ ] Medication administration
- [ ] Vital signs monitoring

#### 19. Emergency Module
- [ ] ER registration & triage
- [ ] ER clinical notes
- [ ] ER billing
- [ ] ER discharge/transfer

#### 20. Operation Theatre Module
- [ ] OT scheduling
- [ ] Pre-op assessment
- [ ] Intra-op notes
- [ ] Post-op recovery

#### 21. Accounting Module
- [ ] Chart of accounts
- [ ] Voucher entry (Payment/Receipt/Journal)
- [ ] Ledger management
- [ ] Trial balance
- [ ] Profit & Loss
- [ ] Balance sheet
- [ ] Bank reconciliation
- [ ] Fiscal year management

#### 22. Reporting Module
- [ ] Billing reports
- [ ] Clinical reports
- [ ] Pharmacy reports
- [ ] Inventory reports
- [ ] Government reports
- [ ] Custom dynamic reports
- [ ] Excel/PDF export

#### 23. Additional Modules
- [ ] Maternity
- [ ] Vaccination
- [ ] CSSD (Central Sterile)
- [ ] Fixed Assets
- [ ] Payroll
- [ ] Helpdesk
- [ ] Incentive management
- [ ] Marketing/Referral
- [ ] SSF (Social Security Fund)
- [ ] Medicare
- [ ] Queue Management
- [ ] Claim Management
- [ ] Verification workflows
- [ ] Dispensary management
- [ ] Social Service Unit

### Phase 4: Database (SQLDelight/SQLite for Local)

#### 24. Local Database Schema
- [ ] Create SQLDelight `.sq` files for local caching
- [ ] Master data tables (Countries, Departments, etc.)
- [ ] User session/local auth data
- [ ] Offline-capable transaction caching
- [ ] Sync queue for offline operations

### Phase 5: Platform-Specific Implementations

#### 25. Android
- [ ] Android entry point with Compose
- [ ] Android-specific permissions (Camera, Storage)
- [ ] Android printing integration
- [ ] Push notifications (FCM)

#### 26. iOS
- [ ] iOS entry point with Compose
- [ ] iOS-specific permissions
- [ ] iOS printing/airprint
- [ ] Push notifications (APNS)

#### 27. Web
- [ ] Compose for Web / Kotlin/JS entry point
- [ ] Responsive design for web
- [ ] Browser-specific features (PWA, offline)
- [ ] PDF generation (jsPDF equivalent)

## Project Structure (Recommended)

```
DanpheEMR-KMP/
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
│
├── shared/
│   ├── build.gradle.kts
│   └── src/
│       ├── commonMain/kotlin/com/danphe/emr/
│       │   ├── data/
│       │   │   ├── api/          # Ktor API clients
│       │   │   ├── dto/          # Data transfer objects
│       │   │   ├── local/        # SQLDelight DAOs
│       │   │   └── repository/   # Repository implementations
│       │   ├── domain/
│       │   │   ├── model/        # Domain models
│       │   │   └── repository/   # Repository interfaces
│       │   ├── di/               # Koin modules
│       │   ├── util/             # Utilities (date, currency, etc.)
│       │   └── security/         # Auth, RBAC
│       ├── commonTest/
│       ├── androidMain/
│       ├── iosMain/
│       └── wasmJsMain/           # Web target
│
├── composeApp/
│   ├── build.gradle.kts
│   └── src/
│       ├── commonMain/kotlin/com/danphe/emr/ui/
│       │   ├── App.kt                 # Root composable
│       │   ├── theme/                 # Material 3 theme
│       │   ├── navigation/            # Voyager nav setup
│       │   ├── components/            # Shared UI components
│       │   │   ├── DanpheDataTable.kt
│       │   │   ├── DanpheDatePicker.kt
│       │   │   ├── DanpheDialog.kt
│       │   │   ├── DanpheAutoComplete.kt
│       │   │   └── ...
│       │   ├── screens/
│       │   │   ├── auth/
│       │   │   ├── dashboard/
│       │   │   ├── patient/
│       │   │   ├── appointment/
│       │   │   ├── billing/
│       │   │   ├── clinical/
│       │   │   ├── lab/
│       │   │   ├── pharmacy/
│       │   │   ├── inventory/
│       │   │   ├── adt/
│       │   │   ├── accounting/
│       │   │   └── ...
│       │   └── viewmodel/
│       ├── androidMain/
│       ├── iosMain/
│       └── wasmJsMain/
│
├── androidApp/
│   └── src/main/
├── iosApp/
├── webApp/
└── database/
    └── local.db                  # SQLDelight schema files
```

## Key Architectural Decisions

### 1. State Management
```kotlin
// ViewModel pattern with StateFlow
class PatientViewModel(
    private val patientRepo: PatientRepository
) : ViewModel() {
    private val _patients = MutableStateFlow<List<Patient>>(emptyList())
    val patients: StateFlow<List<Patient>> = _patients.asStateFlow()
    
    fun loadPatients(query: String) {
        viewModelScope.launch {
            _patients.value = patientRepo.searchPatients(query)
        }
    }
}
```

### 2. API Layer
```kotlin
// Ktor client setup
val httpClient = HttpClient {
    install(ContentNegotiation) { json() }
    install(Auth) {
        bearer {
            loadTokens { BearerTokens(accessToken, refreshToken) }
        }
    }
}
```

### 3. Repository Pattern
```kotlin
class PatientRepository(
    private val api: PatientApi,
    private val localDao: PatientDao
) {
    fun searchPatients(query: String): Flow<List<Patient>> = flow {
        // First emit cached data
        emit(localDao.searchCached(query))
        // Then fetch from API and update cache
        val remote = api.search(query)
        localDao.replaceCache(remote)
        emit(remote)
    }
}
```

### 4. Navigation
```kotlin
// Using Voyager
object PatientListScreen : Screen {
    @Composable
    override fun Content() {
        val navigator = LocalNavigator.currentOrThrow
        val vm = koinViewModel<PatientViewModel>()
        PatientList(
            onPatientClick = { navigator.push(PatientDetailScreen(it.id)) }
        )
    }
}
```

### 5. Nepali Date Support
```kotlin
// Custom calendar handling (critical for this app)
expect class NepaliDateEngine {
    fun toNepali(engDate: LocalDate): NepaliDate
    fun toEnglish(npDate: NepaliDate): LocalDate
    fun getNepaliMonths(): List<NepaliMonth>
}
```

## Migration Strategy

### Phase 1 (Foundation) - 2-3 weeks
- Project scaffolding, CI/CD setup
- Core models, API layer
- Auth & security
- Basic navigation framework

### Phase 2 (Core Features) - 4-6 weeks
- Patient management
- Appointment/Visit
- Billing (basic OP/IP)
- Dashboard

### Phase 3 (Clinical & Diagnostics) - 3-4 weeks
- Clinical notes
- Lab management
- Radiology/DICOM
- Pharmacy

### Phase 4 (Operations) - 4-6 weeks
- ADT (Admission/Discharge/Transfer)
- Nursing
- Emergency
- Operation Theatre
- Inventory/Procurement

### Phase 5 (Financial & Admin) - 3-4 weeks
- Accounting module
- Reporting
- Admin settings
- System admin

### Phase 6 (Additional Modules) - 4-6 weeks
- All remaining modules
- Platform-specific optimization
- Testing & QA
- Deployment

## Key Challenges & Solutions

1. **Nepali Date Calendar** - Custom multiplatform implementation needed
2. **DICOM Viewer** - May need platform-specific implementations
3. **Print Services** - Platform-specific (Android Print, iOS AirPrint, Web Print)
4. **QR/Barcode Scanning** - Use multiplatform camera libraries
5. **DICOM & Imaging** - WebAssembly for web, native SDKs for mobile
6. **Offline Support** - SQLDelight with sync queue
7. **PDF Generation** - Multiplatform PDF library or platform-specific
8. **Performance** - Lazy loading, pagination, efficient recomposition
