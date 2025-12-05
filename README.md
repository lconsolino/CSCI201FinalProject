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

Run the SQL script:

```bash
cd backend/database

mysql -u root -p CSCI201_PROJECT_DATABASE < COMPLETE_CSCI201_Project_Database.sql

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

3. **Configure Build Path:**
   - Right-click project → Build Path → Configure Build Path...
   - Navigate to the Java Build Path → Libraries → Classpath
   - Select Add JARs... and select the two .jar files
   - Click Apply and Close
4. **Deploy to Tomcat:**
   - Right-click project → Run As → Run on Server
   - Select Tomcat 10.1
   - Wait for server to start

5. **Test Backend:**
   ```bash
   curl http://localhost:8080/CSCI201_FinalProject/map_locations
   ```
   Should return JSON with 5 locations.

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
