# User Service API - Creating Entities with Images

## Company Creation (with optional logo)

### Using cURL
```bash
# Create company without logo
curl -X POST http://localhost:8081/api/v1/companies \
  -F 'company={
    "name": "Tech Solutions Inc",
    "email": "contact@techsolutions.com",
    "phone": "+1234567890",
    "location": "New York, USA",
    "description": "Leading IT solutions provider",
    "website": "https://techsolutions.com"
  };type=application/json'

# Create company with logo
curl -X POST http://localhost:8081/api/v1/companies \
  -F 'company={
    "name": "Tech Solutions Inc",
    "email": "contact@techsolutions.com",
    "phone": "+1234567890",
    "location": "New York, USA",
    "description": "Leading IT solutions provider",
    "website": "https://techsolutions.com"
  };type=application/json' \
  -F 'logo=@/path/to/company-logo.png'
```

### Using JavaScript (Fetch)
```javascript
// Create company with logo
const createCompanyWithLogo = async () => {
  const companyData = {
    name: "Tech Solutions Inc",
    email: "contact@techsolutions.com",
    phone: "+1234567890",
    location: "New York, USA",
    description: "Leading IT solutions provider",
    website: "https://techsolutions.com"
  };

  const formData = new FormData();
  formData.append('company', new Blob([JSON.stringify(companyData)], { 
    type: 'application/json' 
  }));
  
  // Add logo file if selected
  const logoInput = document.getElementById('logoInput');
  if (logoInput.files[0]) {
    formData.append('logo', logoInput.files[0]);
  }

  const response = await fetch('http://localhost:8081/api/v1/companies', {
    method: 'POST',
    body: formData
  });

  return await response.json();
};
```

---

## User Creation (with optional avatar)

### Admin Creation

#### Using cURL
```bash
# Create admin without avatar
curl -X POST http://localhost:8081/api/v1/users/admin \
  -F 'admin={
    "fullName": "John Admin",
    "email": "admin@company.com",
    "password": "Admin@123",
    "phone": "+1234567890"
  };type=application/json'

# Create admin with avatar
curl -X POST http://localhost:8081/api/v1/users/admin \
  -F 'admin={
    "fullName": "John Admin",
    "email": "admin@company.com",
    "password": "Admin@123",
    "phone": "+1234567890"
  };type=application/json' \
  -F 'avatar=@/path/to/avatar.jpg'
```

#### Using JavaScript
```javascript
const createAdmin = async (adminData, avatarFile = null) => {
  const formData = new FormData();
  formData.append('admin', new Blob([JSON.stringify(adminData)], { 
    type: 'application/json' 
  }));
  
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  }

  const response = await fetch('http://localhost:8081/api/v1/users/admin', {
    method: 'POST',
    body: formData
  });

  return await response.json();
};
```

### Agent Creation

#### Using cURL
```bash
# Create agent with avatar
curl -X POST http://localhost:8081/api/v1/users/agent \
  -F 'agent={
    "fullName": "Jane Agent",
    "email": "agent@company.com",
    "password": "Agent@123",
    "phone": "+1234567891"
  };type=application/json' \
  -F 'avatar=@/path/to/avatar.jpg'
```

#### Using JavaScript
```javascript
const createAgent = async (agentData, avatarFile = null) => {
  const formData = new FormData();
  formData.append('agent', new Blob([JSON.stringify(agentData)], { 
    type: 'application/json' 
  }));
  
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  }

  const response = await fetch('http://localhost:8081/api/v1/users/agent', {
    method: 'POST',
    body: formData
  });

  return await response.json();
};
```

### Customer Creation

#### Using cURL
```bash
# Create customer with avatar and company
curl -X POST http://localhost:8081/api/v1/users/customer \
  -F 'customer={
    "fullName": "Bob Customer",
    "email": "customer@company.com",
    "password": "Customer@123",
    "phone": "+1234567892",
    "companyId": "123e4567-e89b-12d3-a456-426614174000"
  };type=application/json' \
  -F 'avatar=@/path/to/avatar.jpg'
```

#### Using JavaScript
```javascript
const createCustomer = async (customerData, avatarFile = null) => {
  const formData = new FormData();
  formData.append('customer', new Blob([JSON.stringify(customerData)], { 
    type: 'application/json' 
  }));
  
  if (avatarFile) {
    formData.append('avatar', avatarFile);
  }

  const response = await fetch('http://localhost:8081/api/v1/users/customer', {
    method: 'POST',
    body: formData
  });

  return await response.json();
};
```

---

## File Upload for Existing Entities

### Upload Company Logo
```bash
curl -X POST http://localhost:8081/api/v1/companies/{companyId}/logo \
  -F 'file=@/path/to/logo.png'
```

### Upload User Avatar
```bash
curl -X POST http://localhost:8081/api/v1/users/{userId}/avatar \
  -F 'file=@/path/to/avatar.jpg'
```

### Get Presigned URL for Company Logo
```bash
# Returns a temporary URL valid for 10 minutes
curl -X GET http://localhost:8081/api/v1/companies/{companyId}/logo/url
```

**Response:**
```json
{
  "success": true,
  "message": "Logo URL generated",
  "data": "https://bucket-name.s3.amazonaws.com/logos/uuid.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=..."
}
```

### Get Presigned URL for User Avatar
```bash
# Returns a temporary URL valid for 10 minutes
curl -X GET http://localhost:8081/api/v1/users/{userId}/avatar/url
```

**Response:**
```json
{
  "success": true,
  "message": "Avatar URL generated",
  "data": "https://bucket-name.s3.amazonaws.com/avatars/uuid.jpg?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=..."
}
```

---

## Complete Workflow - React Example

```javascript
import React, { useState } from 'react';

const CompanyRegistrationForm = () => {
  const [companyData, setCompanyData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    description: '',
    website: ''
  });
  
  const [adminData, setAdminData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: ''
  });
  
  const [logoFile, setLogoFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Step 1: Create company with logo
      const companyFormData = new FormData();
      companyFormData.append('company', new Blob([JSON.stringify(companyData)], { 
        type: 'application/json' 
      }));
      
      if (logoFile) {
        companyFormData.append('logo', logoFile);
      }

      const companyResponse = await fetch('http://localhost:8081/api/v1/companies', {
        method: 'POST',
        body: companyFormData
      });

      const companyResult = await companyResponse.json();
      
      if (!companyResult.success) {
        throw new Error(companyResult.message);
      }

      const companyId = companyResult.data.id;
      console.log('✅ Company created with ID:', companyId);

      // Step 2: Create admin user with avatar
      const adminFormData = new FormData();
      adminFormData.append('admin', new Blob([JSON.stringify(adminData)], { 
        type: 'application/json' 
      }));
      
      if (avatarFile) {
        adminFormData.append('avatar', avatarFile);
      }

      const adminResponse = await fetch('http://localhost:8081/api/v1/users/admin', {
        method: 'POST',
        body: adminFormData
      });

      const adminResult = await adminResponse.json();
      
      if (!adminResult.success) {
        throw new Error(adminResult.message);
      }

      console.log('✅ Admin created:', adminResult.data);

      // Success - redirect to login or dashboard
      window.location.href = '/login';
      
    } catch (error) {
      console.error('❌ Registration error:', error.message);
      alert('Error: ' + error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="registration-form">
      <h2>Company Registration</h2>
      
      {/* Company Information */}
      <section>
        <h3>Company Details</h3>
        <input 
          type="text" 
          placeholder="Company Name"
          required
          value={companyData.name}
          onChange={(e) => setCompanyData({...companyData, name: e.target.value})}
        />
        
        <input 
          type="email" 
          placeholder="Company Email"
          required
          value={companyData.email}
          onChange={(e) => setCompanyData({...companyData, email: e.target.value})}
        />
        
        <input 
          type="tel" 
          placeholder="Phone"
          value={companyData.phone}
          onChange={(e) => setCompanyData({...companyData, phone: e.target.value})}
        />
        
        <input 
          type="text" 
          placeholder="Location"
          value={companyData.location}
          onChange={(e) => setCompanyData({...companyData, location: e.target.value})}
        />
        
        <textarea 
          placeholder="Description"
          value={companyData.description}
          onChange={(e) => setCompanyData({...companyData, description: e.target.value})}
        />
        
        <input 
          type="url" 
          placeholder="Website"
          value={companyData.website}
          onChange={(e) => setCompanyData({...companyData, website: e.target.value})}
        />
        
        <label>
          Company Logo (optional):
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => setLogoFile(e.target.files[0])}
          />
        </label>
      </section>

      {/* Admin User Information */}
      <section>
        <h3>Admin Account</h3>
        <input 
          type="text" 
          placeholder="Full Name"
          required
          value={adminData.fullName}
          onChange={(e) => setAdminData({...adminData, fullName: e.target.value})}
        />
        
        <input 
          type="email" 
          placeholder="Admin Email"
          required
          value={adminData.email}
          onChange={(e) => setAdminData({...adminData, email: e.target.value})}
        />
        
        <input 
          type="password" 
          placeholder="Password"
          required
          value={adminData.password}
          onChange={(e) => setAdminData({...adminData, password: e.target.value})}
        />
        
        <input 
          type="tel" 
          placeholder="Phone"
          value={adminData.phone}
          onChange={(e) => setAdminData({...adminData, phone: e.target.value})}
        />
        
        <label>
          Profile Picture (optional):
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files[0])}
          />
        </label>
      </section>

      <button type="submit">Create Company & Admin Account</button>
    </form>
  );
};

export default CompanyRegistrationForm;
```

---

## Important Notes

### 1. S3 Storage Strategy
- **Database Storage**: Only S3 object keys are stored (e.g., `"avatars/uuid.png"`)
- **NOT stored**: Full URLs (they expire and change)
- **Access Method**: Generate presigned URLs on-demand via dedicated endpoints
- **URL Validity**: Presigned URLs are valid for 10 minutes
- **Why**: Presigned URLs provide temporary, secure access without exposing permanent URLs

### 2. Content-Type
- **Do NOT set** `Content-Type` header manually when using FormData
- Browser automatically sets it to `multipart/form-data` with boundary
- JSON part must be sent as Blob with `type: 'application/json'`

### 2. Multipart Form Structure
```javascript
// Correct way
formData.append('company', new Blob([JSON.stringify(data)], { 
  type: 'application/json' 
}));
formData.append('logo', fileObject);

// Wrong way - will fail
formData.append('company', JSON.stringify(data)); // Missing Blob wrapper
```

### 3. File Requirements
- **Supported formats**: JPG, JPEG, PNG, GIF, WebP
- **Recommended size**: Max 5MB per file
- **S3 folders**: 
  - Company logos → `logos/` folder
  - User avatars → `avatars/` folder

### 4. API Endpoints Summary

| Endpoint | Method | Content-Type | Description |
|----------|--------|--------------|-------------|
| `/api/v1/companies` | POST | multipart/form-data | Create company with optional logo |
| `/api/v1/users/admin` | POST | multipart/form-data | Create admin with optional avatar |
| `/api/v1/users/agent` | POST | multipart/form-data | Create agent with optional avatar |
| `/api/v1/users/customer` | POST | multipart/form-data | Create customer with optional avatar |
| `/api/v1/companies/{id}/logo` | POST | multipart/form-data | Upload/update company logo |
| `/api/v1/users/{id}/avatar` | POST | multipart/form-data | Upload/update user avatar |
| `/api/v1/companies/{id}/logo/url` | GET | - | Get presigned URL for company logo (10 min validity) |
| `/api/v1/users/{id}/avatar/url` | GET | - | Get presigned URL for user avatar (10 min validity) |

### 5. Response Format
```json
{
  "success": true,
  "message": "Company created successfully",
  "data": {
    "id": "uuid-here",
    "name": "Tech Solutions Inc",
    "email": "contact@techsolutions.com",
    "logo": "https://bucket.s3.amazonaws.com/logos/uuid_filename.png",
    ...
  }
}
```

### 6. Error Handling
```json
{
  "success": false,
  "message": "Failed to upload logo: File size exceeds limit",
  "data": null
}
```

### 7. Environment Variables Required
```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your-bucket-name
```

---

## Testing with Postman

1. **Set request type**: POST
2. **URL**: `http://localhost:8081/api/v1/companies`
3. **Body**: Select `form-data`
4. **Add fields**:
   - Key: `company`, Type: `File` → Content-Type: `application/json`
     ```json
     {
       "name": "Test Company",
       "email": "test@company.com",
       "phone": "+1234567890"
     }
     ```
   - Key: `logo`, Type: `File` → Select image file

5. **Send** request

---

## Presigned URL Usage Example

### Frontend Flow for Displaying Images

```javascript
// Function to fetch and display user avatar
const displayUserAvatar = async (userId) => {
  try {
    // Step 1: Get presigned URL from backend
    const response = await fetch(`http://localhost:8081/api/v1/users/${userId}/avatar/url`);
    const result = await response.json();
    
    if (result.success && result.data) {
      // Step 2: Use the presigned URL in img tag
      document.getElementById('userAvatar').src = result.data;
      
      // Step 3: URL expires in 10 minutes, refresh if needed
      setTimeout(() => displayUserAvatar(userId), 9 * 60 * 1000); // Refresh after 9 min
    } else {
      // No avatar, show default
      document.getElementById('userAvatar').src = '/default-avatar.png';
    }
  } catch (error) {
    console.error('Failed to load avatar:', error);
  }
};

// React Component Example
const UserProfile = ({ userId }) => {
  const [avatarUrl, setAvatarUrl] = useState(null);
  
  useEffect(() => {
    const fetchAvatarUrl = async () => {
      try {
        const response = await fetch(`http://localhost:8081/api/v1/users/${userId}/avatar/url`);
        const result = await response.json();
        
        if (result.success && result.data) {
          setAvatarUrl(result.data);
        }
      } catch (error) {
        console.error('Failed to load avatar:', error);
      }
    };
    
    fetchAvatarUrl();
    
    // Refresh URL every 9 minutes (before 10 min expiry)
    const interval = setInterval(fetchAvatarUrl, 9 * 60 * 1000);
    return () => clearInterval(interval);
  }, [userId]);
  
  return (
    <div className="user-profile">
      <img 
        src={avatarUrl || '/default-avatar.png'} 
        alt="User Avatar"
        onError={(e) => e.target.src = '/default-avatar.png'}
      />
    </div>
  );
};
```

### Why Presigned URLs?

1. **Security**: Direct S3 access without exposing AWS credentials
2. **Temporary**: URLs expire automatically (10 minutes)
3. **Cost-effective**: No need for proxy/download endpoints
4. **Scalable**: Client downloads directly from S3, not through your server
5. **Flexible**: Can set custom expiration times per use case

### Database Schema

**Users Table:**
```sql
id              UUID PRIMARY KEY
full_name       VARCHAR(255)
email           VARCHAR(255) UNIQUE
avatar          VARCHAR(500)  -- Stores "avatars/uuid.png", NOT full URL
...
```

**Companies Table:**
```sql
id              UUID PRIMARY KEY
name            VARCHAR(255)
email           VARCHAR(255) UNIQUE
logo            VARCHAR(500)  -- Stores "logos/uuid.png", NOT full URL
...
```

