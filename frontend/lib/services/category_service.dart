import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

import '../constants/app_config.dart';
import '../models/category.dart' as models;
import 'auth_service.dart';

class CategoryService extends ChangeNotifier {
  final AuthService _authService;
  List<models.Category> _categories = [];
  bool _isLoading = false;
  String? _error;

  List<models.Category> get categories => _categories;
  bool get isLoading => _isLoading;
  String? get error => _error;

  CategoryService(this._authService);

  Future<void> loadCategories() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await http.get(
        Uri.parse('${AppConfig.apiUrl}/categories'),
        headers: _authService.getAuthHeaders(),
      );

      if (response.statusCode == 200) {
        final responseData = json.decode(response.body);
        final categoriesList = responseData['categories'] as List;

        _categories = categoriesList
            .map((json) => models.Category.fromJson(json))
            .toList();

        _isLoading = false;
        notifyListeners();
      } else {
        final errorData = json.decode(response.body);
        _error = errorData['message'] ?? 'Failed to load categories';
        _isLoading = false;
        notifyListeners();
      }
    } catch (e) {
      _error = 'Network error: ${e.toString()}';
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<Map<String, dynamic>> createCategory({
    required String name,
    String? description,
    String? color,
    String? icon,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('${AppConfig.apiUrl}/categories'),
        headers: _authService.getAuthHeaders(),
        body: json.encode({
          'name': name,
          'description': description,
          'color': color ?? '#3B82F6',
          'icon': icon ?? 'category',
        }),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        final newCategory = models.Category.fromJson(responseData['category']);
        _categories.add(newCategory);
        _sortCategories();
        notifyListeners();

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to create category'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  Future<Map<String, dynamic>> updateCategory(
    String id, {
    String? name,
    String? description,
    String? color,
    String? icon,
  }) async {
    try {
      final updateData = <String, dynamic>{};

      if (name != null) updateData['name'] = name;
      if (description != null) updateData['description'] = description;
      if (color != null) updateData['color'] = color;
      if (icon != null) updateData['icon'] = icon;

      final response = await http.put(
        Uri.parse('${AppConfig.apiUrl}/categories/$id'),
        headers: _authService.getAuthHeaders(),
        body: json.encode(updateData),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        final updatedCategory =
            models.Category.fromJson(responseData['category']);
        final index = _categories.indexWhere((c) => c.id == id);

        if (index != -1) {
          _categories[index] = updatedCategory;
          _sortCategories();
          notifyListeners();
        }

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to update category'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  Future<Map<String, dynamic>> deleteCategory(String id) async {
    try {
      final response = await http.delete(
        Uri.parse('${AppConfig.apiUrl}/categories/$id'),
        headers: _authService.getAuthHeaders(),
      );

      final responseData = json.decode(response.body);

      if (response.statusCode == 200) {
        _categories.removeWhere((category) => category.id == id);
        notifyListeners();

        return {'success': true, 'message': responseData['message']};
      } else {
        return {
          'success': false,
          'message': responseData['message'] ?? 'Failed to delete category'
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Network error: ${e.toString()}'};
    }
  }

  models.Category? getCategoryById(String id) {
    try {
      return _categories.firstWhere((category) => category.id == id);
    } catch (e) {
      return null;
    }
  }

  List<models.Category> get defaultCategories {
    return _categories.where((category) => category.isDefault).toList();
  }

  List<models.Category> get customCategories {
    return _categories.where((category) => !category.isDefault).toList();
  }

  void _sortCategories() {
    _categories.sort((a, b) {
      // Default categories first, then by name
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      return a.name.compareTo(b.name);
    });
  }

  void clearCategories() {
    _categories.clear();
    _error = null;
    notifyListeners();
  }
}
