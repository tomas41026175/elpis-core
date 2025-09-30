<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="/static/normalize.css" />
    <!-- <link rel="icon" href="/static/logo.png" /> -->
    <title>Entry Page 1</title>
  </head>
  <body>
    <h1>Entry Page 1</h1>
    <input type="text" name="name" value="{{ name }}" style="display: none" />
    <input
      type="text"
      name="options"
      value="{{ options }}"
      style="display: none"
    />
    <button onclick="handleClick()">send request</button>
  </body>
  <script src="https://unpkg.com/axios/dist/axios.min.js"></script>
  <script src="https://unpkg.com/md5@2.3.0/dist/md5.min.js"></script>
  <script type="text/javascript">
    try {
      window.env = document.querySelector("input[name='name']").value;
      const options = document.querySelector("input[name='options']").value;
      window.options = JSON.parse(options);
    } catch (error) {
      console.error(error);
    }

    function handleClick() {
      const signKey = "saiudbiqwbiwbdlibdliwq";
      const st = Date.now();

      axios
        .request({
          method: "get",
          url: "/api/project/list",
          params: {
            // project_key1111: '123',
            project_key: "123",
          },
          headers: {
            "Content-Type": "application/json",
            s_sign: MD5(`${signKey}_${st}`),
            s_t: st,
          },
        })
        .then((res) => {
          console.log(res.data);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  </script>
</html>
