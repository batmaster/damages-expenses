import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import 'services/auth_service.dart';
import 'services/expense_service.dart';
import 'services/category_service.dart';
import 'services/summary_service.dart';
import 'screens/auth/login_screen.dart';
import 'screens/home/dashboard_screen.dart';
import 'constants/app_theme.dart';
import 'constants/app_config.dart';

void main() {
  runApp(const ExpenseTrackerApp());
}

class ExpenseTrackerApp extends StatelessWidget {
  const ExpenseTrackerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthService()),
        ChangeNotifierProxyProvider<AuthService, ExpenseService>(
          create: (_) => ExpenseService(AuthService()),
          update: (_, authService, __) => ExpenseService(authService),
        ),
        ChangeNotifierProxyProvider<AuthService, CategoryService>(
          create: (_) => CategoryService(AuthService()),
          update: (_, authService, __) => CategoryService(authService),
        ),
        ChangeNotifierProxyProvider<AuthService, SummaryService>(
          create: (_) => SummaryService(AuthService()),
          update: (_, authService, __) => SummaryService(authService),
        ),
      ],
      child: Consumer<AuthService>(
        builder: (context, authService, _) {
          return MaterialApp(
            title: AppConfig.appName,
            theme: AppTheme.lightTheme,
            darkTheme: AppTheme.darkTheme,
            themeMode: ThemeMode.system,
            debugShowCheckedModeBanner: false,
            home: authService.isAuthenticated
                ? const DashboardScreen()
                : const LoginScreen(),
            builder: (context, child) {
              return MediaQuery(
                data: MediaQuery.of(context).copyWith(
                  textScaler: TextScaler.noScaling,
                ),
                child: child!,
              );
            },
          );
        },
      ),
    );
  }
}
