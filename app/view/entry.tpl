<!DOCTYPE html>
<html class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="stylesheet" href="/static/normalize.css" />
    <!-- <link rel="icon" href="/static/logo.png" /> -->
    <title>{{ name }}</title>
  </head>
  <body>
    <div id="root"></div>
    <input type="text"
           name="projKey"
           value="{{ projKey }}"
           style="display: none">
    <input type="text" name="env" value="{{ env }}" style="display: none" />
    <input type="text"
           name="options"
           value="{{ options }}"
           style="display: none" />
  </body>
  <script>
    try {
      window.projKey = document.querySelector("input[name='projKey']").value;
      window.env = document.querySelector("input[name='env']").value;
      const options = document.querySelector("input[name='options']").value;
      window.options = JSON.parse(options);
    } catch (error) {
      console.error(error);
    }
  </script>
</html>
