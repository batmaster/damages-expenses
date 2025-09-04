import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

import '../constants/app_config.dart';
import 'auth_service.dart';

class SummaryData {
  final String startDate;
  final String endDate;
  final double totalExpenses;
  final double totalIncome;
  final double balance;
  final int transactionCount;

  const SummaryData({
    required this.startDate,
    required this.endDate,
    required this.totalExpenses,
    required this.totalIncome,
    required this.balance,
    required this.transactionCount,
  });

  factory SummaryData.fromJson(Map<String, dynamic> json) {
    return SummaryData(
      startDate: json['period']['startDate'],
      endDate: json['period']['endDate'],
      totalExpenses: (json['totalExpenses'] as num).toDouble(),
      totalIncome: (json['totalIncome'] as num).toDouble(),
      balance: (json['balance'] as num).toDouble(),
      transactionCount: json['transactionCount'] as int,
    );
  }
}

class CategorySummary {
  final Map<String, dynamic>? category;
  final double totalAmount;
  final int transactionCount;

  const CategorySummary({
    this.category,
    required this.totalAmount,
    required this.transactionCount,
  });

  factory CategorySummary.fromJson(Map<String, dynamic> json) {
    return CategorySummary(
      category: json['category'] as Map<String, dynamic>?,
      totalAmount: (json['totalAmount'] as num).toDouble(),
      transactionCount: json['transactionCount'] as int,
    );
  }
}

class TrendData {
  final String period;
  final double expenses;
  final double income;
  final int expenseCount;
  final int incomeCount;

  const TrendData({
    required this.period,
    required this.expenses,
    required this.income,
    required this.expenseCount,
    required this.incomeCount,
  });

  factory TrendData.fromJson(Map<String, dynamic> json) {
    return TrendData(
      period: json['period'] as String,
      expenses: (json['expenses'] as num).toDouble(),
      income: (json['income'] as num).toDouble(),
      expenseCount: json['expenseCount'] as int,
      incomeCount: json['incomeCount'] as int,
    );
  }
}

class CurrentPeriodSummary {
  final String name;
  final String startDate;
  final String endDate;
  final ExpenseSummary expenses;
  final IncomeSummary income;
  final double balance;

  const CurrentPeriodSummary({
    required this.name,
    required this.startDate,
    required this.endDate,
    required this.expenses,
    required this.income,
    required this.balance,
  });

  factory CurrentPeriodSummary.fromJson(Map<String, dynamic> json) {
    return CurrentPeriodSummary(
      name: json['name'] as String,
      startDate: json['startDate'] as String,
      endDate: json['endDate'] as String,
      expenses: ExpenseSummary.fromJson(json['expenses']),
      income: IncomeSummary.fromJson(json['income']),
      balance: (json['balance'] as num).toDouble(),
    );
  }
}

class ExpenseSummary {
  final double total;
  final int count;
  final double changePercent;

  const ExpenseSummary({
    required this.total,
    required this.count,
    required this.changePercent,
  });

  factory ExpenseSummary.fromJson(Map<String, dynamic> json) {
    return ExpenseSummary(
      total: (json['total'] as num).toDouble(),
      count: json['count'] as int,
      changePercent: (json['changePercent'] as num).toDouble(),
    );
  }
}

class IncomeSummary {
  final double total;
  final int count;
  final double changePercent;

  const IncomeSummary({
    required this.total,
    required this.count,
    required this.changePercent,
  });

  factory IncomeSummary.fromJson(Map<String, dynamic> json) {
    return IncomeSummary(
      total: (json['total'] as num).toDouble(),
      count: json['count'] as int,
      changePercent: (json['changePercent'] as num).toDouble(),
    );
  }
}

class SummaryService extends ChangeNotifier {
  final AuthService _authService;

  SummaryData? _overviewSummary;
  List<CategorySummary> _categorySummary = [];
  List<TrendData> _trends = [];
  CurrentPeriodSummary? _currentPeriodSummary;
  bool _isLoading = false;
  String? _error;

  SummaryData? get overviewSummary => _overviewSummary;
  List<CategorySummary> get categorySummary => _categorySummary;
  List<TrendData> get trends => _trends;
  CurrentPeriodSummary? get currentPeriodSummary => _currentPeriodSummary;
  bool get isLoading => _isLoading;
  String? get error => _error;

  SummaryService(this._authService);

  Future<void> loadOverviewSummary({
    DateTime? startDate,
    DateTime? endDate,
    String? categoryId,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final queryParams = <String, String>{};

      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String().split('T')[0];
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String().split('T')[0];
      }
      if (categoryId != null) {
        queryParams['categoryId'] = categoryId;
      }

      final uri = Uri.parse('${AppConfig.apiUrl}/summaries/overview')
          .replace(queryParameters: queryParams);

      final response = await http.get(
        uri,
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        _overviewSummary = SummaryData.fromJson(responseData['summary']);

        _isLoading = false;
        notifyListeners();
      } else {
        final errorData = json.decode(response.body);
        _error = errorData['message'] ?? 'Failed to load overview summary';
        _isLoading = false;
        notifyListeners();
      }
    } catch (e) {
      _error = 'Network error: ${e.toString()}';
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadCategorySummary({
    DateTime? startDate,
    DateTime? endDate,
    String type = 'EXPENSE',
  }) async {
    try {
      final queryParams = <String, String>{
        'type': type,
      };

      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String().split('T')[0];
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String().split('T')[0];
      }

      final uri = Uri.parse('${AppConfig.apiUrl}/summaries/by-category')
          .replace(queryParameters: queryParams);

      final response = await http.get(
        uri,
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        final summaryList = responseData['categorySummary'] as List;

        _categorySummary =
            summaryList.map((json) => CategorySummary.fromJson(json)).toList();

        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error loading category summary: $e');
    }
  }

  Future<void> loadTrends({
    String periodType = 'monthly',
  }) async {
    try {
      final queryParams = <String, String>{
        'type': periodType,
      };

      final uri = Uri.parse('${AppConfig.apiUrl}/summaries/trends')
          .replace(queryParameters: queryParams);

      final response = await http.get(
        uri,
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        final trendsList = responseData['trends'] as List;

        _trends = trendsList.map((json) => TrendData.fromJson(json)).toList();

        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error loading trends: $e');
    }
  }

  Future<void> loadCurrentPeriodSummary({
    String type = 'monthly',
  }) async {
    try {
      final queryParams = <String, String>{
        'type': type,
      };

      final uri = Uri.parse('${AppConfig.apiUrl}/summaries/current-period')
          .replace(queryParameters: queryParams);

      final response = await http.get(
        uri,
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        _currentPeriodSummary =
            CurrentPeriodSummary.fromJson(responseData['currentPeriod']);

        notifyListeners();
      }
    } catch (e) {
      debugPrint('Error loading current period summary: $e');
    }
  }

  void clearSummaries() {
    _overviewSummary = null;
    _categorySummary.clear();
    _trends.clear();
    _currentPeriodSummary = null;
    _error = null;
    notifyListeners();
  }
}
