const bcrypt = require('bcrypt');
async function generate() {
  const password = await bcrypt.hash('123', 10);
  console.log(password);
  return password;
}
generate();