import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

class _CurveClipper extends CustomClipper<Path> {
  final double curveDepth;
  _CurveClipper(this.curveDepth);

  @override
  Path getClip(Size size) {
    final path = Path();
    path.lineTo(0, size.height - curveDepth);
    path.quadraticBezierTo(
      size.width / 2,
      size.height,
      size.width,
      size.height - curveDepth,
    );
    path.lineTo(size.width, 0);
    path.close();
    return path;
  }

  @override
  bool shouldReclip(covariant _CurveClipper oldClipper) => oldClipper.curveDepth != curveDepth;
}

class GradientCurveHeader extends StatelessWidget {
  final double minHeight;
  final Widget child;
  final Gradient gradient;
  final double curveDepth;

  const GradientCurveHeader({
    super.key,
    this.minHeight = 260,
    required this.child,
    this.gradient = AppGradients.sunriseDeep,
    this.curveDepth = 40,
  });

  @override
  Widget build(BuildContext context) {
    return ClipPath(
      clipper: _CurveClipper(curveDepth),
      child: Container(
        width: double.infinity,
        constraints: BoxConstraints(minHeight: minHeight),
        decoration: BoxDecoration(gradient: gradient),
        child: SafeArea(
          bottom: false,
          child: Padding(
            padding: EdgeInsets.only(bottom: curveDepth + 12, top: 8),
            child: child,
          ),
        ),
      ),
    );
  }
}
