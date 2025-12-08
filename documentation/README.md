# Documentation Directory

This directory contains comprehensive documentation for the AI-Powered Job Search Assistant project.

---

## 📚 Documentation Files

### 01_system_architecture.md
**Purpose:** Complete system architecture documentation  
**Contents:**
- Architecture diagrams
- Microservices details
- Data layer specifications
- Security architecture
- External integrations
- Deployment architecture
- Technology stack
- Performance considerations
- Monitoring & logging
- Scalability & disaster recovery

**Last Updated:** 2025-12-08

---

### 02_database_schema.md
**Purpose:** Database schema and design documentation  
**Contents:**
- Entity Relationship Diagram (ERD)
- All 14 table definitions
- Column specifications
- Indexes and constraints
- Multi-tenancy implementation
- Migration strategy
- Performance optimization
- Backup & recovery procedures

**Last Updated:** 2025-12-08

---

### 03_api_documentation.md
**Purpose:** Complete API reference  
**Contents:**
- Authentication endpoints
- Email service endpoints
- Application service endpoints
- Request/response examples
- Error codes
- Rate limiting
- Pagination
- Testing information

**Last Updated:** 2025-12-08

---

### 04_credentials.md
**Purpose:** Connection details and credentials  
**⚠️ SECURITY:** This file contains sensitive information!

**Contents:**
- Local development credentials
- Database connection strings
- Redis connection details
- RabbitMQ credentials
- Service endpoints
- External API credentials
- Test user credentials
- Environment variables
- Production credentials (planned)
- Troubleshooting guides

**Last Updated:** 2025-12-08

**⚠️ IMPORTANT:** This file should NEVER be committed to version control!

---

## 🔒 Security Notes

### Sensitive Files
The following files contain sensitive information and are excluded from Git:
- `04_credentials.md` - Contains all passwords and API keys

### Best Practices
1. Never commit credentials to version control
2. Use environment variables for sensitive data
3. Rotate credentials regularly
4. Use AWS Secrets Manager in production
5. Enable 2FA for all cloud accounts

---

## 📋 How to Use This Documentation

### For Developers
1. Start with `01_system_architecture.md` to understand the overall system
2. Review `02_database_schema.md` for database design
3. Use `03_api_documentation.md` as API reference
4. Check `04_credentials.md` for local setup (never commit!)

### For New Team Members
1. Read system architecture first
2. Setup local environment using credentials doc
3. Review API documentation
4. Understand database schema

### For DevOps
1. Review deployment architecture in system architecture doc
2. Use credentials doc for environment setup
3. Check monitoring & logging sections

---

## 🔄 Maintenance

### When to Update
- After completing each phase
- When adding new services
- When changing database schema
- When adding new API endpoints
- When updating credentials

### Update Process
1. Make changes to relevant documentation file
2. Update "Last Updated" date
3. Review for accuracy
4. Notify team of changes

---

## 📂 Additional Documentation

### Code Documentation
- Javadoc in source code
- README files in each service directory
- Inline comments for complex logic

### External Documentation
- Spring Boot: https://spring.io/projects/spring-boot
- React: https://react.dev/
- PostgreSQL: https://www.postgresql.org/docs/
- Google Gemini: https://ai.google.dev/

---

**Maintained By:** Development Team  
**Contact:** dev-team@jobassistant.com
