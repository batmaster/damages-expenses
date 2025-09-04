import 'category.dart' as models;

enum ExpenseType { expense, income }

class Expense {
  final String id;
  final double amount;
  final String description;
  final DateTime date;
  final ExpenseType type;
  final String userId;
  final String categoryId;
  final models.Category? category;
  final String? bankStatementId;
  final String? bankTransactionId;
  final String? checksum;
  final DateTime createdAt;
  final DateTime updatedAt;

  const Expense({
    required this.id,
    required this.amount,
    required this.description,
    required this.date,
    required this.type,
    required this.userId,
    required this.categoryId,
    this.category,
    this.bankStatementId,
    this.bankTransactionId,
    this.checksum,
    required this.createdAt,
    required this.updatedAt,
  });

  factory Expense.fromJson(Map<String, dynamic> json) {
    return Expense(
      id: json['id'] as String,
      amount: (json['amount'] as num).toDouble(),
      description: json['description'] as String,
      date: DateTime.parse(json['date'] as String),
      type: ExpenseType.values.firstWhere(
        (e) => e.name.toUpperCase() == (json['type'] as String).toUpperCase(),
        orElse: () => ExpenseType.expense,
      ),
      userId: json['userId'] as String,
      categoryId: json['categoryId'] as String,
      category: json['category'] != null
          ? models.Category.fromJson(json['category'] as Map<String, dynamic>)
          : null,
      bankStatementId: json['bankStatementId'] as String?,
      bankTransactionId: json['bankTransactionId'] as String?,
      checksum: json['checksum'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'amount': amount,
      'description': description,
      'date': date.toIso8601String(),
      'type': type.name.toUpperCase(),
      'userId': userId,
      'categoryId': categoryId,
      if (category != null) 'category': category!.toJson(),
      'bankStatementId': bankStatementId,
      'bankTransactionId': bankTransactionId,
      'checksum': checksum,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }

  Expense copyWith({
    String? id,
    double? amount,
    String? description,
    DateTime? date,
    ExpenseType? type,
    String? userId,
    String? categoryId,
    models.Category? category,
    String? bankStatementId,
    String? bankTransactionId,
    String? checksum,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Expense(
      id: id ?? this.id,
      amount: amount ?? this.amount,
      description: description ?? this.description,
      date: date ?? this.date,
      type: type ?? this.type,
      userId: userId ?? this.userId,
      categoryId: categoryId ?? this.categoryId,
      category: category ?? this.category,
      bankStatementId: bankStatementId ?? this.bankStatementId,
      bankTransactionId: bankTransactionId ?? this.bankTransactionId,
      checksum: checksum ?? this.checksum,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  bool get isExpense => type == ExpenseType.expense;
  bool get isIncome => type == ExpenseType.income;
}
