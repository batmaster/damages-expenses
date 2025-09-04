class Category {
  final String id;
  final String name;
  final String? description;
  final String color;
  final String icon;
  final bool isDefault;
  final String userId;
  final DateTime createdAt;
  final DateTime updatedAt;
  final int? expenseCount;

  const Category({
    required this.id,
    required this.name,
    this.description,
    required this.color,
    required this.icon,
    required this.isDefault,
    required this.userId,
    required this.createdAt,
    required this.updatedAt,
    this.expenseCount,
  });

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      color: json['color'] as String,
      icon: json['icon'] as String,
      isDefault: json['isDefault'] as bool,
      userId: json['userId'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
      expenseCount: json['expenseCount'] as int?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'color': color,
      'icon': icon,
      'isDefault': isDefault,
      'userId': userId,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      if (expenseCount != null) 'expenseCount': expenseCount,
    };
  }

  Category copyWith({
    String? id,
    String? name,
    String? description,
    String? color,
    String? icon,
    bool? isDefault,
    String? userId,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? expenseCount,
  }) {
    return Category(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      color: color ?? this.color,
      icon: icon ?? this.icon,
      isDefault: isDefault ?? this.isDefault,
      userId: userId ?? this.userId,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      expenseCount: expenseCount ?? this.expenseCount,
    );
  }
}
