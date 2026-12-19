/**
 * Project Service
 * 
 * Handles project-related business logic and data operations.
 * Inherits from BaseService for common functionality.
 * 
 * @param {import('koa').Application} app - Koa application instance
 * @returns {typeof ProjectService} ProjectService class (instantiated by the service loader)
 */
module.exports = (app) => {
  const BaseService = require("./base")(app);

  /**
   * Project data access. Mounted as `app.service.project`.
   *
   * @class
   * @extends BaseService
   */
  class ProjectService extends BaseService {
    /**
     * Get Project List
     *
     * Retrieves a list of all projects with their details.
     * Currently returns mock data and takes no filter params.
     *
     * @returns {Promise<Array<{id: number, name: string, description: string, createdAt: string, updatedAt: string}>>} Project list
     * 
     * @example
     * const projects = await projectService.getList();
     * // Returns: [{ id: 1, name: "Project 1", ... }, ...]
     */
    async getList() {
      // Return mock project data
      // In a real application, this would query a database
      return [
        {
          id: 1,
          name: "Project 1",
          description: "Description 1",
          createdAt: "2021-01-01",
          updatedAt: "2021-01-01",
        },
        {
          id: 2,
          name: "Project 2",
          description: "Description 2",
          createdAt: "2021-01-01",
          updatedAt: "2021-01-01",
        },
        {
          id: 3,
          name: "Project 3",
          description: "Description 3",
          createdAt: "2021-01-01",
          updatedAt: "2021-01-01",
        },
      ];
    }
  }

  return ProjectService;
};
