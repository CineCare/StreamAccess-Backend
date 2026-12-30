import * as bcrypt from 'bcrypt';

describe('bcrypt', () => {
  // Haché avec bcrypt 5 : les comptes existants doivent pouvoir se connecter
  const storedByVersion5 =
    '$2b$04$f6lVEyxo6LvUoyRIA0hnQu/y8R8MzG.hpqfhUvpJYnHaHze3JzN0e';

  it('should accept what version 5 stored', async () => {
    expect(await bcrypt.compare('Motdepasse_1', storedByVersion5)).toBe(true);
  });

  it('should refuse a wrong value', async () => {
    expect(await bcrypt.compare('Motdepasse_2', storedByVersion5)).toBe(false);
  });
});
