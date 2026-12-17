//import express from "express";
const express = require("express");
const cors = require("cors");

const { initializeDatabase, initAssociations } = require("./models");
const controllers = require("./controllers");
const {
  validateImageUrl,
  validateImageFormat,
} = require("./common/image-validation");
const { requireAuth, optionalAuth } = require("./middleware/auth");

const { requireAdmin } = require("./middleware/adminAuth");
const { checkPermission } = require("./middleware/checkPermission");
const controllersAdmin = require("./controllers/admin");

const env = require("dotenv");
env.config();

const app = express();

// ✅ 全局开启CORS，放在所有路由前面
app.use(
  cors({
    // 生产建议写你的前端域名，不要用 *
    origin: "https://cms.foryet.com",
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
/*
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,POST");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // 预检OPTIONS请求直接返回200，终止
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  next();
});
*/

//import app from "../index.js"; // 导入 index.js 中的 Express 应用
//defineAssociations();
/*
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    next();
});
*/
// 添加日志中间件
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 添加根路由处理
app.get("/", (req, res) => {
  res.json({ message: "Hello from Express on Cloud Functions!" });
});

initAssociations();

app.get("/api/sync-db", async (req, res) => {
  //defineAssociations();
  const ret = await initializeDatabase();
  res.json(ret);
});

//app.get('/proxyimg', controllers.Image.proxyImage);
app.get(
  "/api/imgproxy",
  validateImageUrl,
  validateImageFormat(),
  controllers.Image.imgProxy,
); // validateImageUrl, validateImageFormat(), controllers.Image.imgProxy);

app.get("/api/test", controllers.Article.test);
app.get("/api/articles", controllers.Article.getArticles);
app.post(
  "/api/articles/search",
  optionalAuth,
  controllers.Article.searchArticles,
);
app.post("/api/articles/search-test", controllers.Article.searchArticlesTest);
app.get(
  "/api/articles/pinned",
  optionalAuth,
  controllers.Article.getPinnedArticles,
);
app.get(
  "/api/articles/recent",
  optionalAuth,
  controllers.Article.getRecentArticles,
);
app.get("/api/articles/popular", controllers.Article.getPopularArticles);
app.get("/api/articles/featured", controllers.Article.getFeaturedArticles);
app.post("/api/articles/category", controllers.Article.getCategoryArticles);
app.post("/api/articles/tag", controllers.Article.getTagArticles);
app.get("/api/articles/tag", controllers.Article.getArticlesByTag);
app.get("/api/articles/related", controllers.Article.getRelatedArticles);
app.get("/api/articles/:id", optionalAuth, controllers.Article.getArticleById);
app.post("/api/articles/:id/view", controllers.Article.incrementViewCount);
app.post("/api/articles/:id/like", requireAuth, controllers.Article.toggleLike);
app.post(
  "/api/articles/:id/marked",
  requireAuth,
  controllers.Article.toggleBookmark,
);
app.get(
  "/api/articles/:id/related",
  controllers.Article.getRelatedArticlesById,
);

app.get("/api/categories", controllers.Category.getCategories);
app.get("/api/categories/articles", controllers.Article.getArticles);
app.get(
  "/api/categories/categoryarticles",
  controllers.Category.getCategoryArticlePairs,
);
app.get("/api/categories/slug/:slug", controllers.Category.getCategoryBySlug);
app.get("/api/categories/:id", controllers.Category.getCategoryById);

app.get("/api/tags", controllers.Tag.getTags);
app.get("/api/tags/tagarticles", controllers.Tag.getTagArticlePairs);
app.get("/api/tags/:id", controllers.Tag.getTagById);
app.get("/api/frags", controllers.Frag.getFrags);
app.get("/api/frags/:id", controllers.Frag.getFragById);
app.get("/api/frags/mark/:mark", controllers.Frag.getFragByMark);
app.get("/api/siteinfo", controllers.Site.getSiteInfo);

app.get("/api/formulas", optionalAuth, controllers.Formula.getFormulas);
app.get("/api/formulas/:id", optionalAuth, controllers.Formula.getFormulaById);
app.get(
  "/api/formulas/:id/meta",
  optionalAuth,
  controllers.Formula.getFormulaById,
);
app.post("/api/formulas/:id/view", controllers.Formula.incrementViewCount);
app.post("/api/formulas/:id/like", requireAuth, controllers.Formula.toggleLike);
app.post(
  "/api/formulas/:id/downloadcount",
  controllers.Formula.incrementDownloadCount,
);
app.post(
  "/api/formulas/:id/marked",
  requireAuth,
  controllers.Formula.toggleBookmark,
);

app.get(
  "/api/bdpan/:id/download",
  requireAuth,
  controllers.BaiduToken.getDownloadUrl,
);

app.get("/api/comments", controllers.Comment.getComments);
app.post("/api/comments", optionalAuth, controllers.Comment.createComment);
app.get("/api/comments/my", requireAuth, controllers.Comment.getMyComments);
app.delete("/api/comments/:id", requireAuth, controllers.Comment.deleteComment);
app.post(
  "/api/upload/qiniu-token",
  optionalAuth,
  controllers.Upload.getQiniuToken,
);

app.post("/api/member/register", controllers.Member.register);
app.post("/api/member/login", controllers.Member.login);

// ✅ 密码找回（公开）
app.post("/api/member/forgot-password", controllers.Member.forgotPassword);
app.get("/api/member/verify-reset-token", controllers.Member.verifyResetToken);
app.post("/api/member/reset-password", controllers.Member.resetPassword);
// 需要登录
app.get("/api/member/me", requireAuth, controllers.Member.getMe);
app.put("/api/member/me", requireAuth, controllers.Member.updateMe);
app.put("/api/member/password", requireAuth, controllers.Member.changePassword);
// ✅ 我的数据
app.get("/api/member/likes", requireAuth, controllers.Member.getMyLikes);
app.get(
  "/api/member/bookmarks",
  requireAuth,
  controllers.Member.getMyBookmarks,
);
app.get(
  "/api/member/downloads",
  requireAuth,
  controllers.Member.getMyDownloads,
);

app.get("/api/member/stats", requireAuth, controllers.Member.getMemberStats);

// 个人资料
app.get(
  "/api/member/profile",
  requireAuth,
  controllers.Member.getMemberProfile,
);
app.put(
  "/api/member/profile",
  requireAuth,
  controllers.Member.updateMemberProfile,
);

// 我的评论
app.get("/api/member/comments", requireAuth, controllers.Member.getMyComments);
app.delete(
  "/api/member/comments/:id",
  requireAuth,
  controllers.Member.deleteMyComment,
);

app.post("/api/logs/visit", optionalAuth, controllers.VisitLog.createVisitLog);

// 仪表盘
// 获取仪表盘基础数据
app.get("/api/admin/dashboard/stats", controllersAdmin.Dashboard.stats);
// 获取近 7 天访问趋势（用于迷你趋势图）
app.get(
  "/api/admin/dashboard/visit-trend",
  controllersAdmin.Dashboard.visitTrend,
);
app.get(
  "/api/admin/dashboard/baidu-pv-trend",
  requireAdmin,
  controllersAdmin.Dashboard.getBaiduPvTrend,
);

app.post("/api/admin/login", controllersAdmin.Auth.login);

//app.use(requireAdmin);
app.get("/api/admin/profile", requireAdmin, controllersAdmin.Auth.profile);
app.get("/api/admin/logout", requireAdmin, controllersAdmin.Auth.logout);

// 栏目管理
app.get(
  "/api/admin/categories",
  requireAdmin,
  checkPermission("categories", "view"),
  controllersAdmin.Category.list,
);
app.post(
  "/api/admin/categories",
  requireAdmin,
  checkPermission("categories", "create"),
  controllersAdmin.Category.create,
);
app.put(
  "/api/admin/categories/:id",
  requireAdmin,
  checkPermission("categories", "edit"),
  controllersAdmin.Category.update,
);
app.delete(
  "/api/admin/categories/:id",
  requireAdmin,
  checkPermission("categories", "delete"),
  controllersAdmin.Category.remove,
);

// 标签管理
app.get(
  "/api/admin/tags",
  requireAdmin,
  checkPermission("tags", "view"),
  controllersAdmin.Tag.list,
);
app.post(
  "/api/admin/tags",
  requireAdmin,
  checkPermission("tags", "create"),
  controllersAdmin.Tag.create,
);
app.put(
  "/api/admin/tags/:id",
  requireAdmin,
  checkPermission("tags", "edit"),
  controllersAdmin.Tag.update,
);
app.delete(
  "/api/admin/tags/:id",
  requireAdmin,
  checkPermission("tags", "delete"),
  controllersAdmin.Tag.remove,
);

// ... 文章管理
app.get(
  "/api/admin/articles",
  requireAdmin,
  checkPermission("articles", "view"),
  controllersAdmin.Article.list,
);
app.get(
  "/api/admin/articles/to-push",
  requireAdmin,
  checkPermission("baidupush", "view"),
  controllersAdmin.Article.listForPush,
);
app.get(
  "/api/admin/articles/:id",
  requireAdmin,
  checkPermission("articles", "edit"),
  controllersAdmin.Article.detail,
);
app.post(
  "/api/admin/articles",
  requireAdmin,
  checkPermission("articles", "create"),
  controllersAdmin.Article.create,
);
app.put(
  "/api/admin/articles/:id",
  requireAdmin,
  checkPermission("articles", "edit"),
  controllersAdmin.Article.update,
);
app.delete(
  "/api/admin/articles/:id",
  requireAdmin,
  checkPermission("articles", "delete"),
  controllersAdmin.Article.remove,
);
app.get(
  "/api/admin/qiniu/token",
  requireAdmin,
  controllersAdmin.Upload.getQiniuToken,
);

// ... 下载公式
app.get(
  "/api/admin/formulas",
  requireAdmin,
  checkPermission("formulas", "view"),
  controllersAdmin.Formula.list,
);
app.get(
  "/api/admin/formulas/to-push",
  requireAdmin,
  checkPermission("baidupush", "view"),
  controllersAdmin.Formula.listForPush,
);
app.get(
  "/api/admin/formulas/:fs_id",
  requireAdmin,
  checkPermission("formulas", "edit"),
  controllersAdmin.Formula.detail,
); // ✅ 新增
app.put(
  "/api/admin/formulas/:fs_id",
  requireAdmin,
  checkPermission("formulas", "edit"),
  controllersAdmin.Formula.update,
); // ✅ 修改参数名为 fs_id
app.delete(
  "/api/admin/formulas/:id",
  requireAdmin,
  checkPermission("formulas", "delete"),
  controllersAdmin.Formula.remove,
);

app.get(
  "/api/admin/bdpan/auth/token",
  requireAdmin,
  checkPermission("bdpan", "view"),
  controllersAdmin.Token.getPanToken,
); // 获取网盘授权授权信息
app.get(
  "/api/admin/bdpan/auth/url",
  requireAdmin,
  checkPermission("bdpan", "edit"),
  controllersAdmin.Token.getPanAuthUrl,
); // 获取网盘授权链接
app.post(
  "/api/admin/bdpan/auth",
  requireAdmin,
  checkPermission("bdpan", "edit"),
  controllersAdmin.Token.getPanAuthCode,
); // 通过code换取网盘access token
app.post(
  "/api/admin/bdpan/sync",
  requireAdmin,
  checkPermission("formulas", "sync"),
  controllersAdmin.Token.syncFromPan,
); // 同步网盘上的文件
app.get(
  "/api/admin/bdtongji/auth/token",
  requireAdmin,
  checkPermission("tongji", "view"),
  controllersAdmin.Token.getTongjiToken,
); // 获取百度授权授权信息
app.get(
  "/api/admin/bdtongji/auth/url",
  requireAdmin,
  checkPermission("tongji", "edit"),
  controllersAdmin.Token.getTongjiAuthUrl,
); // 获取百度统计授权链接
app.post(
  "/api/admin/bdtongji/auth",
  requireAdmin,
  checkPermission("tongji", "edit"),
  controllersAdmin.Token.getTongjiAuthCode,
); // 通过code换取统计access token

// 碎片信息
app.get(
  "/api/admin/frags",
  requireAdmin,
  checkPermission("frags", "view"),
  controllersAdmin.Frag.list,
);
app.post(
  "/api/admin/frags",
  requireAdmin,
  checkPermission("frags", "create"),
  controllersAdmin.Frag.create,
); // ✅ 新增
app.put(
  "/api/admin/frags/:id",
  requireAdmin,
  checkPermission("frags", "edit"),
  controllersAdmin.Frag.update,
);
app.delete(
  "/api/admin/frags/:id",
  requireAdmin,
  checkPermission("frags", "delete"),
  controllersAdmin.Frag.remove,
); // ✅ 新增

// ... 互动管理
// 评论
app.get(
  "/api/admin/interactions/comments",
  requireAdmin,
  checkPermission("comments", "view"),
  controllersAdmin.Interaction.getComments,
);
app.put(
  "/api/admin/interactions/comments/:id/status",
  requireAdmin,
  checkPermission("comments", "audit"),
  controllersAdmin.Interaction.updateCommentStatus,
);
app.delete(
  "/api/admin/interactions/comments/:id",
  requireAdmin,
  checkPermission("comments", "delete"),
  controllersAdmin.Interaction.deleteComment,
);

// 点赞
app.get(
  "/api/admin/interactions/likes",
  requireAdmin,
  checkPermission("likes", "view"),
  controllersAdmin.Interaction.getLikes,
);
app.delete(
  "/api/admin/interactions/likes/:id",
  requireAdmin,
  checkPermission("likes", "delete"),
  controllersAdmin.Interaction.deleteLike,
);

// 收藏
app.get(
  "/api/admin/interactions/bookmarks",
  requireAdmin,
  checkPermission("bookmarks", "view"),
  controllersAdmin.Interaction.getBookmarks,
);
app.delete(
  "/api/admin/interactions/bookmarks/:id",
  requireAdmin,
  checkPermission("bookmarks", "delete"),
  controllersAdmin.Interaction.deleteBookmark,
);

// ✅ 下载
app.get(
  "/api/admin/interactions/downloads",
  requireAdmin,
  checkPermission("downloads", "view"),
  controllersAdmin.Interaction.getDownloads,
);
app.delete(
  "/api/admin/interactions/downloads/:id",
  requireAdmin,
  checkPermission("downloads", "delete"),
  controllersAdmin.Interaction.deleteDownload,
);

// ==================== 前台会员 ====================
app.get(
  "/api/admin/members",
  requireAdmin,
  checkPermission("members", "view"),
  controllersAdmin.Member.getMembers,
);
app.put(
  "/api/admin/members/:id/status",
  requireAdmin,
  checkPermission("members", "edit"),
  controllersAdmin.Member.updateMemberStatus,
);
app.delete(
  "/api/admin/members/:id",
  requireAdmin,
  checkPermission("members", "delete"),
  controllersAdmin.Member.deleteMember,
);

// ==================== 系统用户与角色 ====================
// 角色
app.get(
  "/api/admin/system/roles",
  requireAdmin,
  checkPermission("roles", "view"),
  controllersAdmin.User.getRoles,
);
app.post(
  "/api/admin/system/roles",
  requireAdmin,
  checkPermission("roles", "create"),
  controllersAdmin.User.createRole,
);
app.put(
  "/api/admin/system/roles/:id",
  requireAdmin,
  checkPermission("roles", "edit"),
  controllersAdmin.User.updateRole,
);
app.delete(
  "/api/admin/system/roles/:id",
  requireAdmin,
  checkPermission("roles", "delete"),
  controllersAdmin.User.deleteRole,
);

// 系统用户
app.get(
  "/api/admin/system/users",
  requireAdmin,
  checkPermission("users", "view"),
  controllersAdmin.User.getUsers,
);
app.post(
  "/api/admin/system/users",
  requireAdmin,
  checkPermission("users", "create"),
  controllersAdmin.User.createUser,
);
app.put(
  "/api/admin/system/users/:id",
  requireAdmin,
  checkPermission("users", "edit"),
  controllersAdmin.User.updateUser,
);
app.delete(
  "/api/admin/system/users/:id",
  requireAdmin,
  checkPermission("users", "delete"),
  controllersAdmin.User.deleteUser,
);

// ... 系统设置
app.get(
  "/api/admin/settings/config",
  requireAdmin,
  checkPermission("settings", "view"),
  controllersAdmin.Setting.getConfig,
);
app.put(
  "/api/admin/settings/config",
  requireAdmin,
  checkPermission("settings", "edit"),
  controllersAdmin.Setting.updateConfig,
);

app.get(
  "/api/admin/settings/site",
  requireAdmin,
  checkPermission("settings", "view"),
  controllersAdmin.Setting.getSite,
);
app.put(
  "/api/admin/settings/site",
  requireAdmin,
  checkPermission("settings", "edit"),
  controllersAdmin.Setting.updateSite,
);

//全局搜索
app.get(
  "/api/admin/search",
  requireAdmin,
  controllersAdmin.Dashboard.globalSearch,
);

// 百度推送
app.post(
  "/api/admin/baidu/push",
  requireAdmin,
  checkPermission("baidupush", "push"),
  controllersAdmin.BaiduPush.baiduPush,
);
app.get(
  "/api/admin/baidu/push/submitted-ids",
  requireAdmin,
  checkPermission("baidupush", "view"),
  controllersAdmin.BaiduPush.submittedIds,
);
app.get(
  "/api/admin/baidu/push/logs",
  requireAdmin,
  checkPermission("baidupush", "view"),
  controllersAdmin.BaiduPush.getBaiduPushLogs,
);
/*
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('local run on', PORT)
})
*/

// 导出处理函数
//export default app;
module.exports = app;
