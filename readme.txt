1.Project Structure

secure-vault/
├── src/
│   ├── auth/                 # Authentication Layer
│   │   ├── firebase.guard.ts # Validates Firebase Token
│   │   ├── roles.guard.ts    # Checks if User is ADMIN
│   │   ├── current-user.decorator.ts
│   │   └── auth.module.ts
│   ├── files/                # File Metadata & Permissions logic
│   │   ├── dto/
│   │   │   ├── create-file.input.ts
│   │   │   └── update-permission.input.ts
│   │   ├── models/
│   │   │   ├── file.model.ts      # GraphQL Object Type
│   │   │   └── permission.model.ts 
│   │   ├── files.resolver.ts # Queries: getMyFiles, Mutations: createFile, setPermission
│   │   ├── files.service.ts  # Logic: Prisma checks for READ/WRITE access
│   │   └── files.module.ts
│   ├── users/                # Syncing Firebase users to Postgres
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   ├── prisma/
│   │   ├── prisma.service.ts
│   │   └── prisma.module.ts
│   ├── common/               # Enums & Constants
│   │   └── enums/
│   │       └── access-level.enum.ts (READ, WRITE)
│   ├── app.module.ts         # Links GraphQL + Firebase Admin
│   └── main.ts
├── prisma/
│   └── schema.prisma         # Database Schema (The Heart of the app)
├── test/                     # E2E Tests (Supertest)
├── .env                      # DB_URL, FIREBASE_PROJECT_ID
├── firebase-service-account.json
└── package.json


2.Schema 


enum Role {
  ADMIN
  USER
}

enum AccessLevel {
  READ
  WRITE
}

model User {
  id          String       @id @default(uuid())
  firebaseId  String       @unique
  email       String       @unique
  role        Role         @default(USER)
  permissions Permission[]
   activityLogs ActivityLog[] 
}

model File {
  id          String       @id @default(uuid())
  name        String
    path        String 
  url         String
  createdAt   DateTime     @default(now())
  permissions Permission[]
   activityLogs ActivityLog[]
}

model Permission {
  id          String      @id @default(uuid())
  user        User        @relation(fields: [userId], references: [id])
  userId      String
  file        File        @relation(fields: [fileId], references: [id])
  fileId      String
  accessLevel AccessLevel // READ or WRITE

  @@unique([userId, fileId]) // One permission record per user per file
}
model ActivityLog {
  id        String   @id @default(uuid())
  action    String   // e.g., "UPLOAD_FILE", "GRANT_PERMISSION"
  details   String?  // e.g., "Gave READ access to user@test.com"
  userId    String   // The user who performed the action
  user      User     @relation(fields: [userId], references: [id])
  fileId    String?
  file      File?    @relation(fields: [fileId], references: [id])
  createdAt DateTime @default(now())
}

 3. Api key code
 // Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDFV4yJIcEPYLDPrI5psNSMmX-9JkyZULQ",
  authDomain: "vault-f1339.firebaseapp.com",
  projectId: "vault-f1339",
  storageBucket: "vault-f1339.firebasestorage.app",
  messagingSenderId: "640627581021",
  appId: "1:640627581021:web:bf517f7891aa13616a6db4",
  measurementId: "G-84VBRJVR64"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
// new key AIzaSyBys1ggcy0SzhHSwxS1-C4AIjLBbH_loZg
// AIzaSyDFV4yJIcEPYLDPrI5psNSMmX-9JkyZULQ --> got this in console google cloud api

4.Dependencies

"dependencies": {
    "@apollo/server": "^5.4.0",
    "@as-integrations/express5": "^1.1.2",
    "@nestjs/apollo": "^13.2.4",
    "@nestjs/common": "^11.0.1",
    "@nestjs/config": "^4.0.3",
    "@nestjs/core": "^11.0.1",
    "@nestjs/graphql": "^13.2.4",
    "@nestjs/passport": "^11.0.5",
    "@nestjs/platform-express": "^11.0.1",
    "@prisma/adapter-pg": "^7.3.0",
    "@prisma/client": "^7.3.0",
    "axios": "^1.13.5",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.3",
    "dotenv": "^17.2.4",
    "firebase-admin": "^13.6.1",
    "graphql": "^16.12.0",
    "multer": "^2.0.2",
    "passport-jwt": "^4.0.1",
    "pg": "^8.18.0",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@eslint/eslintrc": "^3.2.0",
    "@eslint/js": "^9.18.0",
    "@nestjs/cli": "^11.0.0",
    "@nestjs/schematics": "^11.0.0",
    "@nestjs/testing": "^11.0.1",
    "@types/express": "^5.0.0",
    "@types/jest": "^30.0.0",
    "@types/multer": "^2.0.0",
    "@types/node": "^22.10.7",
    "@types/pg": "^8.16.0",
    "@types/supertest": "^6.0.2",
    "eslint": "^9.18.0",
    "eslint-config-prettier": "^10.0.1",
    "eslint-plugin-prettier": "^5.2.2",
    "globals": "^16.0.0",
    "jest": "^30.0.0",
    "prettier": "^3.4.2",
    "prisma": "^7.3.0",
    "source-map-support": "^0.5.21",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-loader": "^9.5.2",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.7.3",
    "typescript-eslint": "^8.20.0"
  }
  

  5. Query and resolver 


1. REGISTER USER

Mutation: mutation Register { register(input: { email:
“john@example.com” password: “Password@123” }) { id email } }

Description: Creates a new user with email and password.

Sample Response: { “data”: { “register”: { “id”: “clx123abc”, “email”:
“john@example.com” } } }

2. LOGIN

Mutation: mutation Login { login(input: { email: “john@example.com”
password: “Password@123” }) }

Description: Validates credentials and returns JWT token.

Sample Response: { “data”: { “login”:
“eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…” } }

Use this token in headers: { “Authorization”: “Bearer YOUR_TOKEN” }

3. ME (CURRENT USER)

Query: query { me { id email role } }

Description: Returns currently logged-in user information.

4. GET ALL USERS (ADMIN)

Query: query { getAllUsers { id email role } }

Description: Returns list of all users (Admin only).

5. FIND USER BY EMAIL

Query: query { findUserByEmail(email: “john@example.com”) { id email } }

Description: Finds user by email. Used for permission management.

6. GET MY PROFILE WITH FILES

Query: query { getMyProfileWithFiles { id email files { id name } } }

Description: Returns user profile including related files and
permissions.

============================================================ FILES
MODULE ============================================================

1. GET SINGLE FILE

Query: query { getFile(id: “file_id_here”) { id name ownerId } }

Description: Returns a single file if user has access permission.

2. GRANT PERMISSION (ADMIN)

Mutation: mutation { grantPermission( fileId: “file_id_here” email:
“user@example.com” level: READ ) }

Description: Grants file access permission to a user by email.
AccessLevel can be READ, WRITE, ADMIN.

Sample Response: { “data”: { “grantPermission”: true } }

3. REVOKE PERMISSION (ADMIN)

Mutation: mutation { revokePermission( fileId: “file_id_here” email:
“user@example.com” ) }

Description: Revokes file access permission from user.

4. UPDATE FILE

Mutation: mutation { updateFile( fileId: “file_id_here” newName:
“Updated_File_Name” ) { id name } }

Description: Updates file metadata (Requires WRITE or ADMIN access).

5. DELETE FILE

Mutation: mutation { deleteFile(fileId: “file_id_here”) }

Description: Permanently deletes file.

6. GET MY ACCESSIBLE FILES

Query: query { getMyAccessibleFiles { id name } }

Description: Returns all files user has permission to access.

============================================================ ACTIVITY
LOGS & STATS
============================================================

1. GET ACTIVITY LOGS (ADMIN)

Query: query { getActivityLogs { id action createdAt } }

Description: Returns audit logs including user and file information.

2. GET VAULT STATS

Query: query { getVaultStats { totalFiles totalUsers totalStorageUsed }
}

Description: Returns global vault statistics.