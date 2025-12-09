# CRUD Admin Implementation - Technical Details

## 📁 Files Modified

### 1. **services/api.ts**
**New Functions Added:**

```typescript
// Fetch all employees
export const fetchEmployees = async (): Promise<any[]>

// Fetch single employee by ID
export const fetchEmployee = async (id: number): Promise<any>

// Create/Add new employee
export const addEmployee = async (
  name: string, 
  email: string, 
  faceImage: File
): Promise<{ success: boolean; message: string }>

// Update existing employee
export const updateEmployee = async (
  id: number, 
  name: string, 
  email: string, 
  faceImage?: File
): Promise<{ success: boolean; message: string }>

// Delete employee
export const deleteEmployee = async (
  id: number
): Promise<{ success: boolean; message: string }>
```

### 2. **types.ts**
**New Interface:**

```typescript
export interface Employee {
  id: number;
  name: string;
  email: string;
  photoUrl?: string;
  created_at?: string;
}
```

### 3. **pages/Admin.tsx**
**State Management (NEW):**

```typescript
// Employee Management State
const [activeTab, setActiveTab] = useState<'attendance' | 'employees'>('attendance');
const [employees, setEmployees] = useState<Employee[]>([]);
const [employeesLoading, setEmployeesLoading] = useState(false);
const [showEmployeeModal, setShowEmployeeModal] = useState(false);
const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
const [employeeFormData, setEmployeeFormData] = useState({ 
  name: '', 
  email: '', 
  photo: null as File | null 
});
const [submittingForm, setSubmittingForm] = useState(false);
const [employeeSearchTerm, setEmployeeSearchTerm] = useState('');
```

**Key Functions (NEW):**

```typescript
// Load all employees
const loadEmployees = async (): Promise<void>

// Open add modal
const openAddEmployeeModal = (): void

// Open edit modal with employee data
const openEditEmployeeModal = (employee: Employee): void

// Close modal and reset form
const closeEmployeeModal = (): void

// Handle form input changes
const handleEmployeeFormChange = (e: React.ChangeEvent<HTMLInputElement>): void

// Submit form (CREATE or UPDATE)
const handleSubmitEmployeeForm = async (e: React.FormEvent): Promise<void>

// Delete employee with confirmation
const handleDeleteEmployee = async (employee: Employee): Promise<void>

// Filter employees by search term
const filteredEmployees = employees.filter(emp => ...)
```

## 🔄 Data Flow

### CREATE (Add Employee)
```
User clicks "Tambah Karyawan" 
  ↓
Modal opens with empty form
  ↓
User fills name, email, uploads photo
  ↓
Form validates
  ↓
addEmployee(name, email, photo) called
  ↓
API POST to /employees
  ↓
Success → Close modal → Reload employees → Show success alert
Fail → Show error alert
```

### READ (Get Employees)
```
Tab changes to "Employees"
  ↓
loadEmployees() triggered
  ↓
fetchEmployees() called
  ↓
API GET from /employees
  ↓
Parse response and update state
  ↓
Render employee grid
```

### UPDATE (Edit Employee)
```
User clicks "Edit" on employee card
  ↓
Modal opens with pre-filled form
  ↓
User modifies fields and optionally uploads new photo
  ↓
Form validates
  ↓
updateEmployee(id, name, email, photo?) called
  ↓
API POST to /employees/{id} with _method=PUT
  ↓
Success → Close modal → Reload employees → Show success alert
Fail → Show error alert
```

### DELETE (Remove Employee)
```
User clicks "Hapus" on employee card
  ↓
Confirmation dialog appears
  ↓
User confirms deletion
  ↓
deleteEmployee(id) called
  ↓
API DELETE to /employees/{id}
  ↓
Success → Reload employees → Show success alert
Fail → Show error alert
```

## 🎯 UI Components

### Employee Tab Navigation
- Two tabs: "📊 Data Absensi" and "👥 Kelola Karyawan"
- Active tab highlighted with border and color
- Click to switch between attendance and employee management

### Employee Grid
- Responsive: 1 column (mobile) → 2 columns (tablet) → 3 columns (desktop)
- Card layout showing:
  - Employee photo (avatar fallback)
  - Name
  - Email
  - Edit and Delete buttons

### Modal Dialog
- Centered overlay with backdrop blur
- Form fields:
  - Name (text input)
  - Email (email input)
  - Photo (file upload with drag-drop style)
- Validation messages for required fields
- Submit/Cancel buttons

### Search Bar
- Real-time filtering by name or email
- Clears results when empty

## 📊 API Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Karyawan berhasil disimpan & didaftarkan ke AI.",
  "data": {
    "id": 1,
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "image_path": "photos/employee_1.jpg"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Email sudah terdaftar"
}
```

## ⚙️ Form Validation

**Add Employee:**
- ✓ Name: required, not empty
- ✓ Email: required, valid email format
- ✓ Photo: required (for AI training)

**Update Employee:**
- ✓ Name: required, not empty
- ✓ Email: required, valid email format
- ✓ Photo: optional (keep existing if not provided)

**Client-side validation** uses basic checks before API calls.

## 🎨 Tailwind Classes Used

- **Buttons**: `px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl`
- **Inputs**: `bg-slate-900/50 border border-slate-600 rounded-lg`
- **Cards**: `bg-slate-800 border border-slate-700 rounded-xl`
- **Grid**: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- **Loading**: `animate-spin border-4`
- **Transitions**: `transition-all duration-300`

## 🔒 Security Notes

1. **Frontend Validation**: Checks before API submission
2. **Backend Validation**: Should validate on server side
3. **Authentication**: Add auth headers if needed
4. **File Upload**: Accept only image/* MIME types
5. **CORS**: API must allow origin

## 📱 Responsive Breakpoints

- **Mobile**: < 640px (single column)
- **Tablet**: 768px - 1024px (2 columns)
- **Desktop**: > 1024px (3 columns)

## 🚀 Performance Optimizations

1. Load employees only when tab is active
2. Debounce search for filtering
3. Lazy load employee photos
4. Cache employee data in state
5. Show loading spinners during API calls

## 🐛 Error Handling

1. API errors caught and logged to console
2. User-friendly error messages in alerts
3. Validation errors before submission
4. Network error messages
5. File upload error handling

## 📚 Dependencies

- **React**: useState, useEffect hooks
- **TypeScript**: Type safety
- **Lucide Icons**: SVG icons (Plus, Edit2, Trash2, etc.)
- **SweetAlert2**: Modal dialogs and alerts
- **Tailwind CSS**: Styling
- **Fetch API**: HTTP requests
