/**
 * Business Service
 *
 * Product data for the schema pages.
 * Inherits from BaseService for common functionality.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns BusinessService class (instantiated by the service loader)
 */
module.exports = (app) => {
  const BaseService = require("./base")(app);

  /**
   * @typedef {object} Product
   * @property {string} product_id
   * @property {string} product_name
   * @property {number} price
   * @property {number} inventory
   * @property {string} create_time - "YYYY-MM-DD HH:mm:ss"
   */

  // shortcut: in-memory sample rows, lost on restart; replace with a database query when one is added
  /** @type {Product[]} */
  const productList = Array.from({ length: 120 }, (_, i) => {
    const no = i + 1;
    // starts at 2026-02-05 20:23:22, one hour apart
    const createTime = new Date(
      Date.UTC(2026, 1, 5, 20, 23, 22) + i * 3600 * 1000,
    );
    return {
      product_id: String(no),
      product_name: `product${no}`,
      price: Math.round((39 + i * 7.35) * 100) / 100,
      inventory: 9999 - i * 13,
      create_time: createTime.toISOString().slice(0, 19).replace("T", " "),
    };
  });

  /**
   * Business data access. Mounted as `app.service.business`.
   */
  return class BusinessService extends BaseService {
    /**
     * Get one page of products.
     *
     * @param {object} params
     * @param {string} params.projKey - Project key, put in front of every product_name, e.g. "pdd-product1"
     * @param {number} params.page - Page number, from 1
     * @param {number} params.size - Rows per page
     * @returns {Promise<{ list: Product[], total: number }>} Rows of the page and the count of all rows
     */
    async getList({ projKey, productName, page, size }) {
      // copies: the sample rows are shared by every project
      let list = productList.map((item) => ({
        ...item,
        product_name: `${projKey}-${item.product_name}`,
      }));

      // filter before paging, so every page and the total are right
      if (productName) {
        list = list.filter((item) => item.product_name.includes(productName));
      }

      const start = (page - 1) * size;

      return { list: list.slice(start, start + size), total: list.length };
    }

    /**
     * Delete one product.
     *
     * @param {object} params
     * @param {string} params.productId - Product id
     * @returns {Promise<boolean>} false when no product has this id
     */
    async remove({ productId }) {
      const index = productList.findIndex(
        (item) => item.product_id === productId,
      );
      if (index < 0) return false;
      productList.splice(index, 1);
      return true;
    }

    /**
     * Get the product names for a search select.
     *
     * @param {object} params
     * @param {string} params.projKey - Project key, same prefix as getList
     * @returns {Promise<{ list: { key: string, label: string, value: string }[] }>}
     */
    async getProductEnumList({ projKey }) {
      // same prefixed name as getList, so the chosen value matches the product_name filter
      const list = productList.map((item) => {
        const name = `${projKey}-${item.product_name}`;
        return { key: item.product_id, label: name, value: name };
      });
      return { list };
    }
  };
};
