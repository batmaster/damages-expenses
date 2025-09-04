class AppConfig {
  static const String appName = 'Expense Tracker';
  static const String version = '1.0.0';

  // API Configuration
  static const String baseUrl = 'http://localhost:3002';
  static const String apiUrl = '$baseUrl/api';

  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String userKey = 'user_data';

  // Pagination
  static const int defaultPageSize = 20;

  // File Upload
  static const int maxFileSize = 10 * 1024 * 1024; // 10MB
  static const List<String> allowedFileTypes = ['pdf', 'csv', 'xlsx', 'xls'];

  // Date Formats
  static const String dateFormat = 'yyyy-MM-dd';
  static const String displayDateFormat = 'MMM dd, yyyy';
  static const String timeFormat = 'HH:mm';
}
