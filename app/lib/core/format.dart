String _group(int n) => n.toString().replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');

/// € 142,000
String eur(int n) => '€ ${_group(n)}';

/// TUESDAY 15 DECEMBER, for the eyebrow above large titles.
String todayLine([DateTime? d]) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  final t = d ?? DateTime.now();
  return '${days[t.weekday - 1]} ${t.day} ${months[t.month - 1]}';
}

String hhmm([DateTime? d]) {
  final t = d ?? DateTime.now();
  return '${t.hour.toString().padLeft(2, '0')}:${t.minute.toString().padLeft(2, '0')}';
}
