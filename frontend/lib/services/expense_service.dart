import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

import '../constants/app_config.dart';
import '../models/expense.dart';
import 'auth_service.dart';

class ExpenseService extends ChangeNotifier {
  final AuthService _authService;
  List<Expense> _expenses = [];
  bool _isLoading = false;
  String? _error;
  int _currentPage = 1;
  int _totalPages = 1;
  bool _hasMore = true;

  List<Expense> get expenses => _expenses;
  bool get isLoading => _isLoading;
  String? get error => _error;
  int get currentPage => _currentPage;
  int get totalPages => _totalPages;
  bool get hasMore => _hasMore;

  ExpenseService(this._authService);

  Future<void> loadExpenses({
    int page = 1,
    int limit = 20,
    DateTime? startDate,
    DateTime? endDate,
    String? categoryId,
    ExpenseType? type,
    String? search,
    bool refresh = false,
  }) async {
    if (refresh || page == 1) {
      _expenses.clear();
      _currentPage = 1;
    }

    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final queryParams = <String, String>{
        'page': page.toString(),
        'limit': limit.toString(),
      };

      if (startDate != null) {
        queryParams['startDate'] = startDate.toIso8601String().split('T')[0];
      }
      if (endDate != null) {
        queryParams['endDate'] = endDate.toIso8601String().split('T')[0];
      }
      if (categoryId != null) {
        queryParams['categoryId'] = categoryId;
      }
      if (type != null) {
        queryParams['type'] = type.name.toUpperCase();
      }
      if (search != null && search.isNotEmpty) {
        queryParams['search'] = search;
      }

      final uri = Uri.parse('${AppConfig.apiUrl}/expenses')
          .replace(queryParameters: queryParams);

      final response = await http.get(
        uri,
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        final expensesList = responseData['expenses'] as List;
        final pagination = responseData['pagination'];

        final newExpenses =
            expensesList.map((json) => Expense.fromJson(json)).toList();

        if (page == 1) {
          _expenses = newExpenses;
        } else {
          _expenses.addAll(newExpenses);
        }

        _currentPage = pagination['page'];
        _totalPages = pagination['pages'];
        _hasMore = _currentPage < _totalPages;

        _isLoading = false;
        notifyListeners();
      } else {
        final errorData = json.decode(response.body);
        _error = errorData['message'] ?? 'Failed to load expenses';
        _isLoading = false;
        notifyListeners();
      }
    } catch (e) {
      _error = 'Network error: ${e.toString()}';
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<Map<String, dynamic>> createExpense({
    required double amount,
    required String description,
    required DateTime date,
    required String categoryId,
    ExpenseType type = ExpenseType.expense,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('${AppConfig.apiUrl}/expenses'),
        headers: _authService.getAuthHeaders(),
        body: json.encode({
          'amount': amount,
          'description': description,
          'date': date.toIso8601String().split('T')[0],
          'categoryId': categoryId,
          'type': type.name.toUpperCase(),
        }),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        final newExpense = Expense.fromJson(responseData['expense']);
        _expenses.insert(0, newExpense);
        notifyListeners();

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to create expense'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  Future<Map<String, dynamic>> updateExpense(
    String id, {
    double? amount,
    String? description,
    DateTime? date,
    String? categoryId,
    ExpenseType? type,
  }) async {
    try {
      final updateData = <String, dynamic>{};

      if (amount != null) updateData['amount'] = amount;
      if (description != null) updateData['description'] = description;
      if (date != null)
        updateData['date'] = date.toIso8601String().split('T')[0];
      if (categoryId != null) updateData['categoryId'] = categoryId;
      if (type != null) updateData['type'] = type.name.toUpperCase();

      final response = await http.put(
        Uri.parse('${AppConfig.apiUrl}/expenses/$id'),
        headers: _authService.getAuthHeaders(),
        body: json.encode(updateData),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        final updatedExpense = Expense.fromJson(responseData['expense']);
        final index = _expenses.indexWhere((e) => e.id == id);

        if (index != -1) {
          _expenses[index] = updatedExpense;
          notifyListeners();
        }

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to update expense'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  Future<Map<String, dynamic>> deleteExpense(String id) async {
    try {
      final response = await http.delete(
        Uri.parse('${AppConfig.apiUrl}/expenses/$id'),
        headers: _authService.getAuthHeaders(),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        _expenses.removeWhere((expense) => expense.id == id);
        notifyListeners();

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to delete expense'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  Future<Expense?> getExpenseById(String id) async {
    try {
      final response = await http.get(
        Uri.parse('${AppConfig.apiUrl}/expenses/$id'),
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        return Expense.fromJson(responseData['expense']);
      }
      return null;
    } catch (e) {
      debugPrint('Error fetching expense: $e');
      return null;
    }
  }

  void clearExpenses() {
    _expenses.clear();
    _currentPage = 1;
    _totalPages = 1;
    _hasMore = true;
    _error = null;
    notifyListeners();
  }
}
