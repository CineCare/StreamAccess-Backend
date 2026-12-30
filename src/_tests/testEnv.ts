// Valeurs factices : les tests ne doivent dépendre d'aucun vrai secret
process.env.JWT_SECRET ||= 'test-secret';
process.env.ROUNDS_OF_HASHING ||= '4';
process.env.ADMIN_EMAILS ||= 'admin@example.com';
