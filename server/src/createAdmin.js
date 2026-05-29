const db = require("./config/db");
const bcrypt = require("bcryptjs");

const password = bcrypt.hashSync("1234", 10);

db.run(
  `
INSERT INTO users (name,email,password,role)
VALUES ('Admin','admin@mail.com','${password}','admin')
`,
  function (err) {
    if (err) {
      console.error(err.message);
    } else {
      console.log("Admin created");
    }
  },
);
