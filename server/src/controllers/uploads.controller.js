const storage = require("../services/storage");

// POST /uploads/sign (P4-01): fields for a direct browser upload into docs/<userId>/.
function signUpload(req, res) {
  res.json(storage.signUpload(req.user._id));
}

module.exports = { signUpload };
