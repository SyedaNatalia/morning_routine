// ignore_for_file: deprecated_member_use

import 'dart:math';
import 'package:flutter/material.dart';
import 'package:morning_routine/widgets/app_back_button.dart';
import '../theme/app_theme.dart';
import '../widgets/gradient_curve_header.dart';
import '../widgets/gradient_button.dart';
import '../widgets/app_text_field.dart';
import '../widgets/fade_slide_in.dart';
import '../routes/app_routes.dart';
import '../services/auth_service.dart';

class SignupScreen extends StatefulWidget {
  const SignupScreen({super.key});

  @override
  State<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends State<SignupScreen>
    with TickerProviderStateMixin {
  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  final confirmPasswordController = TextEditingController();
  bool isLoading = false;

  // ---- Animation controllers (UI only, no logic impact) ----
  late final AnimationController _floatController;
  late final AnimationController _rotateController;
  late final AnimationController _formController;
  late final AnimationController _glowController;
  late final AnimationController _shimmerController;
  late final Animation<double> _formFade;
  late final Animation<Offset> _formSlide;

  @override
  void initState() {
    super.initState();

    _floatController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 6),
    )..repeat(reverse: true);

    _shimmerController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 25),
    )..repeat();

    _rotateController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 40),
    )..repeat();

    _formController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..forward();

    _glowController = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 4),
    )..repeat(reverse: true);

    _formFade = CurvedAnimation(
      parent: _formController,
      curve: const Interval(0.2, 1.0, curve: Curves.easeOut),
    );

    _formSlide = Tween<Offset>(
      begin: const Offset(0, 0.08),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _formController,
      curve: const Interval(0.2, 1.0, curve: Curves.easeOutCubic),
    ));
  }

  Future<void> _handleSignup() async {
    final name = nameController.text.trim();
    final email = emailController.text.trim();
    final password = passwordController.text.trim();
    final confirmPassword = confirmPasswordController.text.trim();

    if (name.isEmpty || email.isEmpty || password.isEmpty || confirmPassword.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('All fields are required')),
      );
      return;
    }

    if (password != confirmPassword) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Passwords do not match')),
      );
      return;
    }

    setState(() => isLoading = true);

    try {
      final result = await AuthService.signup(name, email, password);

      if (!mounted) return;
      setState(() => isLoading = false);

      if (result['success'] == true) {
        Navigator.of(context).pushReplacementNamed(AppRoutes.onboarding);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(result['message'] ?? 'Signup failed')),
        );
      }
    } catch (e) {
      if (!mounted) return;
      setState(() => isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Connection error: $e')),
      );
    }
  }

  @override
  void dispose() {
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    confirmPasswordController.dispose();
    _floatController.dispose();
    _rotateController.dispose();
    _formController.dispose();
    _glowController.dispose();
    _shimmerController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: context.colors.background,
      body: Stack(
        children: [
          // Soft moving glow blobs for atmospheric depth behind everything.
          Positioned.fill(
            child: IgnorePointer(
              child: AnimatedBuilder(
                animation: _glowController,
                builder: (context, _) {
                  return CustomPaint(
                    painter: _GlowBlobsPainter(
                      _glowController.value,
                      isDark: Theme.of(context).brightness == Brightness.dark,
                    ),
                  );
                },
              ),
            ),
          ),

          SafeArea(
            child: LayoutBuilder(
              builder: (context, constraints) {
                return SingleChildScrollView(
                  physics: const BouncingScrollPhysics(),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: IntrinsicHeight(
                      child: Column(
                        children: [
                          _buildHeader(),
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 28),
                              child: FadeTransition(
                                opacity: _formFade,
                                child: SlideTransition(
                                  position: _formSlide,
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.stretch,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const SizedBox(height: 18),
                                      _buildFormCard(context),
                                      const SizedBox(height: 20),
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          Text('Already have an account?',
                                              style: TextStyle(
                                                  color: context.colors.textMuted)),
                                          TextButton(
                                            onPressed: () => Navigator.of(context).pop(),
                                            child: const Text('Log In',
                                                style: TextStyle(
                                                    color: AppColors.primary,
                                                    fontWeight: FontWeight.w700)),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 12),
                                      _buildBottomIllustrations(context),
                                      const SizedBox(height: 8),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------------
  // Bottom illustration icons — decorative, fills the empty space.
  // ---------------------------------------------------------------------
  Widget _buildBottomIllustrations(BuildContext context) {
    return SizedBox(
      height: 64,
      child: AnimatedBuilder(
        animation: _floatController,
        builder: (context, _) {
          final bob = 4 * sin(_floatController.value * 2 * pi);
          return Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Transform.translate(
                offset: Offset(0, bob),
                child: _illustrationIcon(Icons.coffee_sharp),
              ),
              Transform.translate(
                offset: Offset(0, -bob),
                child: _illustrationIcon(Icons.self_improvement_sharp, big: true),
              ),
              Transform.translate(
                offset: Offset(0, bob),
                child: _illustrationIcon(Icons.checklist_rtl_outlined),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _illustrationIcon(IconData icon, {bool big = false}) {
    final size = big ? 44.0 : 34.0;
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: AppColors.primary.withOpacity(0.08),
        shape: BoxShape.circle,
      ),
      child: Icon(icon, size: size, color: AppColors.primary.withOpacity(0.55)),
    );
  }

  // ---------------------------------------------------------------------
  // Header with logo + animated decorative background icons
  // ---------------------------------------------------------------------
  Widget _buildHeader() {
    return GradientCurveHeader(
      minHeight: 230,
      gradient: AppGradients.sunriseDeep,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned.fill(
            child: AnimatedBuilder(
              animation: _rotateController,
              builder: (context, _) {
                return CustomPaint(
                  painter: _OrbitIconsPainter(_rotateController.value),
                );
              },
            ),
          ),

          _floatingIcon(
            icon: Icons.wb_cloudy_outlined,
            top: 20,
            right: 18,
            size: 20,
            opacity: 0.28,
            phase: 2.1,
          ),
          _floatingIcon(
            icon: Icons.auto_awesome_rounded,
            top: 50,
            right: 55,
            size: 14,
            opacity: 0.4,
            phase: 1.4,
          ),
          _floatingIcon(
            icon: Icons.star_rounded,
            top: 74,
            right: 26,
            size: 10,
            opacity: 0.35,
            phase: 3.0,
          ),

          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 28),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const AppBackButton(),
                const SizedBox(height: 6),
                ScaleIn(
                  child: AnimatedBuilder(
                    animation: _floatController,
                    builder: (context, child) {
                      final lift = 4 * sin(_floatController.value * pi);
                      return Transform.translate(
                        offset: Offset(0, -lift),
                        child: child,
                      );
                    },
                    child: Container(
                      width: 64,
                      height: 72,
                      padding: const EdgeInsets.all(8),
                      child: Image.asset(
                        'assets/logo/morning.png',
                        fit: BoxFit.contain,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Create Account',
                  style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w700,
                      color: Colors.white),
                ),
                const SizedBox(height: 6),
                Text(
                  'Start building better mornings today',
                  style: TextStyle(fontSize: 14, color: Colors.white.withOpacity(0.9)),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _floatingIcon({
    required IconData icon,
    double? top,
    double? bottom,
    double? left,
    double? right,
    required double size,
    required double opacity,
    required double phase,
  }) {
    return Positioned(
      top: top,
      bottom: bottom,
      left: left,
      right: right,
      child: AnimatedBuilder(
        animation: _floatController,
        builder: (context, child) {
          final t = _floatController.value * 2 * pi + phase;
          final dy = 6 * sin(t);
          final dx = 3 * cos(t * 0.6);
          return Transform.translate(
            offset: Offset(dx, dy),
            child: child,
          );
        },
        child: Icon(icon, size: size, color: Colors.white.withOpacity(opacity)),
      ),
    );
  }

  // ---------------------------------------------------------------------
  // Card wrapping the form fields — bold border with a glowing diamond
  // that continuously travels around the whole card, slow + smooth.
  // ---------------------------------------------------------------------
  Widget _buildFormCard(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        Container(
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
          decoration: BoxDecoration(
            color: context.colors.background,
            borderRadius: BorderRadius.circular(AppRadius.lg),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.06),
                blurRadius: 24,
                offset: const Offset(0, 10),
              ),
            ],
            border: Border.all(
              color: AppColors.primary.withOpacity(0.12),
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              AppTextField(
                controller: nameController,
                hint: 'Full name',
                icon: Icons.person_outline_rounded,
              ),
              const SizedBox(height: 16),
              AppTextField(
                controller: emailController,
                hint: 'Email address',
                icon: Icons.mail_outline_rounded,
                keyboardType: TextInputType.emailAddress,
              ),
              const SizedBox(height: 16),
              AppTextField(
                controller: passwordController,
                hint: 'Password',
                icon: Icons.lock_outline_rounded,
                isPassword: true,
              ),
              const SizedBox(height: 16),
              AppTextField(
                controller: confirmPasswordController,
                hint: 'Confirm password',
                icon: Icons.lock_outline_rounded,
                isPassword: true,
              ),
              const SizedBox(height: 22),
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 250),
                child: isLoading
                    ? Container(
                        key: const ValueKey('loading'),
                        height: 52,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(AppRadius.lg),
                          gradient: LinearGradient(
                            colors: [
                              AppColors.primary.withOpacity(0.7),
                              AppColors.primary,
                            ],
                          ),
                        ),
                        child: const Center(
                          child: SizedBox(
                            width: 22,
                            height: 22,
                            child: CircularProgressIndicator(
                              strokeWidth: 2.4,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          ),
                        ),
                      )
                    : GradientButton(
                        key: const ValueKey('idle'),
                        label: 'Create Account',
                        onPressed: _handleSignup,
                      ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Paints faint orbiting dots behind the header content for subtle depth.
class _OrbitIconsPainter extends CustomPainter {
  final double progress;
  _OrbitIconsPainter(this.progress);

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width * 0.78, size.height * 0.28);

    for (int i = 0; i < 4; i++) {
      final paint = Paint()..color = Colors.white.withOpacity(0.12 - i * 0.02);
      final radius = 30.0 + (i * 20);
      final angle = progress * 2 * pi + (i * 1.7);
      final dx = center.dx + radius * cos(angle);
      final dy = center.dy + radius * sin(angle) * 0.5;
      canvas.drawCircle(Offset(dx, dy), 3.0 - (i * 0.4), paint);
    }
  }

  @override
  bool shouldRepaint(covariant _OrbitIconsPainter oldDelegate) =>
      oldDelegate.progress != progress;
}

/// Soft, slowly-pulsing blurred glow blobs placed across the screen so
/// empty areas read as intentional atmospheric background.
class _GlowBlobsPainter extends CustomPainter {
  final double progress;
  final bool isDark;
  _GlowBlobsPainter(this.progress, {required this.isDark});

  @override
  void paint(Canvas canvas, Size size) {
    final blobs = [
      Offset(size.width * 0.1, size.height * 0.5),
      Offset(size.width * 0.9, size.height * 0.6),
      Offset(size.width * 0.5, size.height * 0.9),
    ];

    for (int i = 0; i < blobs.length; i++) {
      final pulse = 0.5 + 0.5 * sin(progress * 2 * pi + i * 2);
      final radius = 80.0 + pulse * 18;
      final paint = Paint()
        ..color = AppColors.primary.withOpacity(isDark ? 0.05 : 0.03)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 60);
      canvas.drawCircle(blobs[i], radius, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _GlowBlobsPainter oldDelegate) =>
      oldDelegate.progress != progress || oldDelegate.isDark != isDark;
}