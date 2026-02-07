const app = require('./functions/server');

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`RIBH standalone server running on ${port}`);
});
