import 'api_service.dart';
import 'auth_service.dart';

class RoutineService {
  static Future<Map<String, dynamic>> getTemplates() async {
    final token = await AuthService.getToken();
    return await ApiService.get('/routines/templates', token: token);
  }

  static Future<Map<String, dynamic>> getMyRoutines() async {
    final token = await AuthService.getToken();
    return await ApiService.get('/routines/my-routines', token: token);
  }

  static Future<Map<String, dynamic>> createRoutine({
    required String title,
    required String description,
    required String icon,
    required String color,
    required List<Map<String, dynamic>> activities,
  }) async {
    final token = await AuthService.getToken();
    return await ApiService.post('/routines', {
      'title': title,
      'description': description,
      'icon': icon,
      'color': color,
      'activities': activities,
    }, token: token);
  }

  static Future<Map<String, dynamic>> completeActivity(int activityId, int routineId) async {
    final token = await AuthService.getToken();
    return await ApiService.post('/routines/complete-activity', {
      'activityId': activityId,
      'routineId': routineId,
    }, token: token);
  }

  static Future<Map<String, dynamic>> getHistory(int year, int month) async {
    final token = await AuthService.getToken();
    return await ApiService.get('/routines/history?year=$year&month=$month', token: token);
  }

  static Future<Map<String, dynamic>> getStreak() async {
    final token = await AuthService.getToken();
    return await ApiService.get('/routines/streak', token: token);
  }
}