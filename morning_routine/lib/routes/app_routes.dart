import 'package:flutter/material.dart';
import '../models/activity_model.dart';
import '../screens/login_screen.dart';
import '../screens/signup_screen.dart';
import '../screens/forgot_password_screen.dart';
import '../screens/onboarding_screen.dart';
import '../screens/home_screen.dart';
import '../screens/routine_builder_screen.dart';
import '../screens/active_routine_screen.dart';
import '../screens/settings_screen.dart';
import '../screens/history_screen.dart';
import '../screens/edit_profile_screen.dart';

class AppRoutes {
  static const String login = '/login';
  static const String signup = '/signup';
  static const String forgotPassword = '/forgot-password';
  static const String onboarding = '/onboarding';
  static const String home = '/home';
  static const String routineBuilder = '/routine-builder';
  static const String activeRoutine = '/active-routine';
  static const String settings = '/settings';
  static const String notifications= '/notifications';
  static const String history = '/history';
  static const String editProfile = '/edit-profile';

  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case login:
        return MaterialPageRoute(builder: (_) => const LoginScreen(), settings: settings);
      case signup:
        return MaterialPageRoute(builder: (_) => const SignupScreen(), settings: settings);
      case forgotPassword:
        return MaterialPageRoute(builder: (_) => const ForgotPasswordScreen(), settings: settings);
      case onboarding:
        return MaterialPageRoute(builder: (_) => const OnboardingScreen(), settings: settings);
      case home:
  final tabIndex = settings.arguments as int? ?? 0;
  return MaterialPageRoute(builder: (_) => HomeScreen(initialTab: tabIndex), settings: settings);
      case routineBuilder:
        final args = settings.arguments as List<ActivityModel>? ?? [];
        return MaterialPageRoute(builder: (_) => RoutineBuilderScreen(activities: args), settings: settings);
      case activeRoutine:
  final args = settings.arguments as ActiveRoutineArgs;
  return MaterialPageRoute(
    builder: (_) => ActiveRoutineScreen(
      routineTitle: args.routineTitle,
      activities: args.activities,
      routineId: args.routineId,
    ),
    settings: settings,
  );
      case AppRoutes.settings:
        return MaterialPageRoute(builder: (_) => const SettingsScreen(), settings: settings);
      case history:
        return MaterialPageRoute(builder: (_) => const HistoryScreen(), settings: settings);
      case editProfile:
      return MaterialPageRoute(builder: (_) => const EditProfileScreen(), settings: settings);
      default:
        return MaterialPageRoute(builder: (_) => const LoginScreen(), settings: settings);
    }
  }
}

/// Argument bundle for the Active Routine screen.
class ActiveRoutineArgs {
  final String routineTitle;
  final List<ActivityModel> activities;
  final int routineId;
  ActiveRoutineArgs({required this.routineTitle, required this.activities, required this.routineId});
}