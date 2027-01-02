/**
 * Business Controller
 *
 * Handles the product APIs used by the schema pages.
 * Inherits from BaseController for common functionality.
 *
 * @param {import('koa')} app - Koa application instance
 * @returns BusinessController class (instantiated by the controller loader)
 */
module.exports = (app) => {
  const BaseController = require("./base")(app);

  /**
   * Controller for business APIs. Mounted as `app.controller.business`.
   */
  class BusinessController extends BaseController {
    /**
     * Get one page of products.
     *
     * @route GET /api/proj/product/list
     * @param {import('koa').Context} ctx - `ctx.request.query.page` / `size` are strings (checked by router-schema)
     * @returns {Promise<void>} `{ success, data: Product[], metaData: { total } }`
     */
    async getList(ctx) {
      const {
        product_name: productName,
        page = "1",
        size = "50",
      } = ctx.request.query;

      const { list, total } = await app.service.business.getList({
        projKey: ctx.projKey,
        productName,
        page: Number(page),
        size: Number(size),
      });

      // data: the rows of this page; metaData.total: count of all rows, for the pagination
      this.success(ctx, list, { total });
    }

    /**
     * Delete one product.
     *
     * @route DELETE /api/proj/product
     * @param {import('koa').Context} ctx - `ctx.request.body.product_id` is the product id
     * @returns {Promise<void>} `{ success, data: { product_id } }`, or code 404 when no product has this id
     */
    async remove(ctx) {
      const { product_id: productId } = ctx.request.body;
      const removed = await app.service.business.remove({ productId });
      if (!removed) {
        this.fail(ctx, `product ${productId} not found`, 404);
        return;
      }

      this.success(ctx, { product_id: productId });
    }

    /**
     * Get the product names for the search bar's dynamic select.
     *
     * @route GET /api/proj/product_enum/list
     * @param {import('koa').Context} ctx
     * @returns {Promise<void>} `{ success, data: { key, label, value }[] }`
     */
    async getProductEnumList(ctx) {
      const { list } = await app.service.business.getProductEnumList({
        projKey: ctx.projKey,
      });
      this.success(ctx, list);
    }
  }

  return BusinessController;
};
