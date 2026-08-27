import 'package:shared_preferences/shared_preferences.dart';
import 'api_service.dart';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:http_parser/http_parser.dart';

class AuthService {
  // Signup
  static Future<Map<String, dynamic>> signup(String name, String email, String password) async {
    final result = await ApiService.post('/auth/signup', {
      'name': name,
      'email': email,
      'password': password,
    });

    if (result['success'] == true) {
      await _saveSession(result['token'], result['user']);
    }
    return result;
  }

  // Login
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final result = await ApiService.post('/auth/login', {
      'email': email,
      'password': password,
    });

    if (result['success'] == true) {
      await _saveSession(result['token'], result['user']);
    }
    return result;
  }

  // Save Token&user info
  static Future<void> _saveSession(String token, Map<String, dynamic> user) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString('token', token);
  await prefs.setInt('userId', user['id']);
  await prefs.setString('userName', user['name']);
  await prefs.setString('userEmail', user['email']);
  await prefs.setString('profilePicture', user['profile_picture'] ?? '');
}

  // Saved token 
  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  // Check is user login or not
  static Future<bool> isLoggedIn() async {
    final token = await getToken();
    return token != null;
  }

  // Saved user name 
static Future<String?> getUserName() async {
  final prefs = await SharedPreferences.getInstance();
  return prefs.getString('userName');
}

// Saved user email 
static Future<String?> getUserEmail() async {
  final prefs = await SharedPreferences.getInstance();
  return prefs.getString('userEmail');
}

static Future<Map<String, dynamic>> updateProfile(String name, String email) async {
  final token = await getToken();
  final result = await ApiService.put('/auth/profile', {
    'name': name,
    'email': email,
  }, token: token);

  if (result['success'] == true) {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('userName', result['user']['name']);
    await prefs.setString('userEmail', result['user']['email']);
  }
  return result;
}

static Future<Map<String, dynamic>> uploadProfilePicture(File imageFile) async {
  final token = await getToken();
  final uri = Uri.parse('${ApiService.baseUrl}/auth/profile-picture');

  final extension = imageFile.path.split('.').last.toLowerCase();
  final mimeSubtype = extension == 'jpg' ? 'jpeg' : extension;

  final request = http.MultipartRequest('POST', uri);
  request.headers['Authorization'] = 'Bearer $token';
  request.files.add(
    await http.MultipartFile.fromPath(
      'image',
      imageFile.path,
      contentType: MediaType('image', mimeSubtype),
    ),
  );

  final streamedResponse = await request.send();
  final response = await http.Response.fromStream(streamedResponse);
  final result = jsonDecode(response.body);

  if (result['success'] == true) {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('profilePicture', result['user']['profile_picture'] ?? '');
  }
  return result;
}

// Saved profile picture path
static Future<String?> getProfilePicture() async {
  final prefs = await SharedPreferences.getInstance();
  return prefs.getString('profilePicture');
}

static Future<Map<String, dynamic>> forgotPassword(String email) async {
  return await ApiService.post('/auth/forgot-password', {'email': email});
}

static Future<Map<String, dynamic>> resetPassword(String email, String otp, String newPassword) async {
  return await ApiService.post('/auth/reset-password', {
    'email': email,
    'otp': otp,
    'newPassword': newPassword,
  });
}

  // Logout
  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }
}