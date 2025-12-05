# USC Study Spots Finder

##  Additional Documentation

- **[Frontend README](frontend/README.md)** - React/TypeScript setup, component architecture, and development guide
- **[Backend README](backend/README.md)** - Servlet documentation, API specifications, and database schema details

## Quick Start

### 1. Database Setup

Start MySQL and create the database:

```bash
mysql -u root -p
```

```sql
CREATE DATABASE CSCI201_PROJECT_DATABASE;
exit;
```

Run the SQL scripts in this order:

```bash
cd backend/database

# 1. Create tables and schema
mysql -u root -p CSCI201_PROJECT_DATABASE < CSCI201_Project_Database.sql

# 2. Insert user data
mysql -u root -p CSCI201_PROJECT_DATABASE < CSCI201_Project_User_Table_Starter.sql

# 3. Insert location data
mysql -u root -p CSCI201_PROJECT_DATABASE < CSCI201_Project_Locations_Table_Starter.sql

# 4. Insert review data
mysql -u root -p CSCI201_PROJECT_DATABASE < CSCI201_Project_Review_Table_Starter.sql
```

**Important:** Update the database password in all servlet files to match your MySQL root password.

### 2. Backend Setup (Eclipse)

1. **Create Dynamic Web Project:**
   - File → New → Dynamic Web Project
   - Project name: `CSCI201_FinalProject`
   - Target runtime: Apache Tomcat v10.1
   - Click Finish

2. **Add Servlet Files:**
   - Copy all `.java` files from `backend/servlets/`
   - Paste into `src/main/java/com/csci201/servlets/` in Eclipse

3. **Deploy to Tomcat:**
   - Right-click project → Run As → Run on Server
   - Select Tomcat 10.1
   - Wait for server to start

4. **Test Backend:**
   ```bash
   curl http://localhost:8080/CSCI201_FinalProject/map_locations
   ```
   Should return JSON with 3 locations.

### 3. Frontend Setup

Navigate to frontend directory and install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend will run at: `http://localhost:5173`
