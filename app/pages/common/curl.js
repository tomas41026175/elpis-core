import axios from "axios";
import md5 from "md5";
import { ElMessage } from "element-plus";
// ElMessage is called from js, so the template resolver never sees it: import its style here
import "element-plus/es/components/message/style/css";

/**
 * Send a signed request to the backend API.
 *
 * Adds the `s_t` / `s_sign` headers that the api-sign-verify middleware checks,
 * and `proj_key` (for project-handler) on `/api/proj/` requests when the page has
 * a current project.
 * Never rejects: check `success` instead of using try/catch. A failed API response
 * with code 400, 445, 446 or 50000 also shows an error message on the page.
 *
 * @param {object} options
 * @param {string} options.url - Request path, e.g. "/api/project/list"
 * @param {string} [options.method="post"] - HTTP method
 * @param {object} [options.headers={}] - Extra request headers
 * @param {object} [options.query={}] - URL query params
 * @param {object} [options.data={}] - Request body
 * @param {import('axios').ResponseType} [options.responseType="json"] - Response type
 * @param {number} [options.timeout=60000] - Timeout in ms
 * @param {string} [options.errorMessage="Network Error"] - Message shown when the API answers code 50000
 * @returns {Promise<{ success?: boolean, data?: any, metaData?: object, code?: number | string, message?: string }>}
 *   - Success: `{ success: true, data, metaData }`
 *   - API error: `{ success: false, code, message }`
 *   - Timeout: `{ code: 504, message: "Request Timeout" }`, without `success`
 *   - Other network errors: the axios error itself, without `success`
 *
 * @example
 * const res = await $curl({ method: "get", url: "/api/project/list", query: { proj_key: "pdd" } });
 * if (res.success) list.value = res.data;
 */
const curl = ({
  url,
  method = "post",
  headers = {},
  query = {},
  data = {},
  responseType = "json",
  timeout = 60000,
  errorMessage = "Network Error",
}) => {
  // must match the key and format in app/middleware/api-sign-verify.js
  const signKey = "saiudbiqwbiwbdlibdliwq";
  const st = Date.now();

  const dtoHeaders = {
    ...headers,
    s_t: st,
    s_sign: md5(`${signKey}_${st}`),
  };

  // same path check as app/middleware/project-handler.js
  if (url.indexOf("/api/proj/") > -1 && window.projKey) {
    dtoHeaders.proj_key = window.projKey;
  }

  // map our option names to axios' names (query => params)
  const ajaxSetting = {
    url,
    method,
    params: query,
    data,
    responseType,
    timeout,
    headers: dtoHeaders,
  };

  return axios
    .request(ajaxSetting)
    .then((response) => {
      // axios puts the response body on response.data
      const resData = response.data;

      // every API answers HTTP 200, `success` tells whether it worked
      const { success } = resData;

      if (!success) {
        const { message, code } = resData;

        if (code === 400) {
          ElMessage.error("request params invalid");
        } else if (code === 445) {
          ElMessage.error("request not allow");
        } else if (code === 446) {
          ElMessage.error("project key not found");
        } else if (code === 50000) {
          ElMessage.error(errorMessage);
        }

        console.error(message);

        return Promise.resolve({ success, code, message });
      }

      const { data, metaData } = resData;
      return Promise.resolve({ success, data, metaData });
    })
    .catch((error) => {
      const { message } = error;

      if (message.match(/timeout/)) {
        return Promise.resolve({
          message: "Request Timeout",
          code: 504,
        });
      }

      return Promise.resolve(error);
    });
};

export default curl;
