# Development Rules for Expense Tracker App

## General Rules

### Code Style and Standards
1. **No Emoji Usage**: Do not use emojis in code, comments, documentation, or user interface text
2. **Consistent Naming**: Use camelCase for variables and functions, PascalCase for classes and components
3. **Documentation**: All public functions and classes must have clear documentation
4. **Error Handling**: Implement comprehensive error handling with meaningful error messages
5. **Code Comments**: Write clear, concise comments explaining complex logic

### File Organization
1. **Monorepo Structure**: Maintain clear separation between frontend and backend
2. **Consistent Directory Structure**: Follow established patterns for both Flutter and Node.js projects
3. **Import Organization**: Group imports logically (external packages, internal modules, relative imports)

## Flutter Frontend Rules

### Architecture and State Management
1. **Provider Pattern**: Use Provider for state management
2. **Service Layer**: Separate API calls into dedicated service classes
3. **Model Classes**: Create dedicated model classes for all data structures
4. **Widget Composition**: Break down complex widgets into smaller, reusable components
5. **Responsive Design**: Ensure compatibility with web, tablet, and mobile screen sizes

### Code Standards
1. **Material Design 3**: Use Material Design 3 components and guidelines
2. **Accessibility**: Implement proper semantic labels and screen reader support
3. **Performance**: Use const constructors where possible to optimize rebuilds
4. **Type Safety**: Use strict typing and avoid dynamic types unless necessary
5. **Asset Management**: Organize assets in appropriate folders with descriptive names

### API Integration
1. **HTTP Client**: Use Dio package for HTTP requests with proper error handling
2. **Authentication**: Implement JWT token management with automatic refresh
3. **Caching**: Implement appropriate caching strategies for API responses
4. **Offline Support**: Handle offline scenarios gracefully

## Backend API Rules (ElysiaJS + Prisma)

### Architecture and Design
1. **RESTful API**: Follow REST principles for endpoint design
2. **Modular Structure**: Organize code into routes, middleware, services, and utilities
3. **Database Schema**: Use Prisma schema with proper relationships and constraints
4. **Authentication**: Implement JWT-based authentication with proper security measures
5. **Validation**: Use Elysia's built-in validation for all input data

### Security Standards
1. **Input Validation**: Validate and sanitize all user inputs
2. **Password Security**: Use bcrypt for password hashing with appropriate salt rounds
3. **CORS Configuration**: Configure CORS properly for cross-origin requests
4. **Rate Limiting**: Implement rate limiting to prevent abuse
5. **SQL Injection Prevention**: Use Prisma ORM to prevent SQL injection attacks

### Data Management
1. **Duplicate Prevention**: Implement checksum-based duplicate detection for transactions
2. **Soft Deletes**: Consider implementing soft deletes for important data
3. **Data Integrity**: Maintain referential integrity with proper foreign key constraints
4. **Indexing**: Create appropriate database indexes for performance
5. **Migration Strategy**: Use Prisma migrations for database schema changes

### Error Handling and Logging
1. **Structured Errors**: Return consistent error response format
2. **HTTP Status Codes**: Use appropriate HTTP status codes for different scenarios
3. **Logging**: Implement comprehensive logging for debugging and monitoring
4. **Validation Errors**: Provide clear validation error messages
5. **Graceful Degradation**: Handle service failures gracefully

## File Processing Rules

### Bank Statement Processing
1. **File Type Validation**: Support PDF, CSV, Excel files with proper validation
2. **Size Limits**: Enforce reasonable file size limits (10MB max)
3. **Parsing Accuracy**: Implement robust parsing with error recovery
4. **Transaction Matching**: Use multiple criteria for duplicate detection
5. **Status Tracking**: Track processing status and provide user feedback

### Data Extraction
1. **Format Support**: Support multiple bank statement formats
2. **Date Parsing**: Handle various date formats robustly
3. **Amount Parsing**: Parse currency amounts with different formats
4. **Category Mapping**: Implement intelligent category mapping for imported transactions
5. **Error Reporting**: Provide detailed error reports for failed imports

## Testing Rules

### Unit Testing
1. **Test Coverage**: Maintain high test coverage for critical functionality
2. **Test Organization**: Organize tests to mirror source code structure
3. **Mock Services**: Use proper mocking for external dependencies
4. **Edge Cases**: Test edge cases and error conditions thoroughly
5. **Integration Tests**: Include integration tests for API endpoints

### Quality Assurance
1. **Code Reviews**: Require code reviews for all changes
2. **Static Analysis**: Use linters and static analysis tools
3. **Performance Testing**: Test performance under realistic load conditions
4. **Security Testing**: Regular security audits and vulnerability assessments
5. **User Acceptance Testing**: Validate features against user requirements

## Deployment and DevOps Rules

### Environment Management
1. **Environment Variables**: Use environment variables for configuration
2. **Development Setup**: Provide clear setup instructions for new developers
3. **Database Migrations**: Automate database migrations in deployment pipeline
4. **Build Process**: Implement consistent build and deployment processes
5. **Monitoring**: Set up proper monitoring and alerting for production

### Version Control
1. **Git Workflow**: Use clear commit messages and branching strategy
2. **Change Documentation**: Document breaking changes and migration guides
3. **Release Management**: Follow semantic versioning for releases
4. **Backup Strategy**: Implement regular backup procedures for production data
5. **Rollback Plan**: Have clear rollback procedures for failed deployments

## Performance Rules

### Frontend Performance
1. **Bundle Size**: Optimize bundle size for web deployment
2. **Image Optimization**: Compress and optimize images and assets
3. **Lazy Loading**: Implement lazy loading for non-critical components
4. **Caching Strategy**: Use appropriate caching for API responses and assets
5. **Memory Management**: Avoid memory leaks with proper disposal of resources

### Backend Performance
1. **Database Optimization**: Optimize database queries and use appropriate indexes
2. **Connection Pooling**: Use connection pooling for database connections
3. **Response Time**: Maintain fast API response times (< 200ms for most endpoints)
4. **Pagination**: Implement pagination for large data sets
5. **Caching**: Use Redis or similar for caching frequently accessed data

These rules should be followed consistently throughout the development process to ensure code quality, maintainability, and performance.