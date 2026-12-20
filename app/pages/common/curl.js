import axios from "axios";
import md5 from "md5";
import { ElMessage } from "element-plus";
// ElMessage is called from js, so the template resolver never sees it: import its style here
import "element-plus/es/components/message/style/css";

/**
 * frontend curl method
 * @param options request params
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
  // handle creditial for danamic api
  const signKey = "saiudbiqwbiwbdlibdliwq";
  const st = Date.now();

  // construct req params trans params to axios params
  const ajaxSetting = {
    url,
    method,
    params: query,
    data,
    responseType,
    timeout,
    headers: {
      ...headers,
      s_t: st,
      s_sign: md5(`${signKey}_${st}`),
    },
  };

  return axios
    .request(ajaxSetting)
    .then((response) => {
      // axios puts the response body on response.data
      const resData = response.data;

      // BE api response format
      const { success } = resData;

      // failed
      if (!success) {
        const { message, code } = resData;

        if (code === 400) {
          ElMessage.error("request params invalid");
        } else if (code === 445) {
          ElMessage.error("request not allow");
        } else if (code === 50000) {
          ElMessage.error(errorMessage);
        }

        console.error(message);

        return Promise.resolve({ success, code, message });
      }

      // success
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
