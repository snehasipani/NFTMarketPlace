// export const parseMultipartForm = (req, res, next) => {
//   // Multipart form parsing logic
//   // Example: using `formidable` or other library for file parsing
//   const formidable = require('formidable');
//   const form = new formidable.IncomingForm();
//   form.parse(req, (err, fields, files) => {
//     if (err) {
//       console.error('Form parsing error:', err);
//       return res.status(500).json({ error: 'Error parsing form data' });
//     }
//     req.body = fields;
//     req.files = files;
//     next();
//   });
// };
import nextConnect from 'next-connect'
import multiparty from 'multiparty'

const middleware = nextConnect()

middleware.use((req, res, next) => {
  const form = new multiparty.Form()
  form.parse(req, function (err, fields, files) {
    if (err) {
      console.log(err)
      next()
    }
    req.body = fields
    req.files = files
    next()
  })
})

export default middleware