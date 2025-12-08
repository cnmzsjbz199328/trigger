import { UrlDatabase, Env } from "./db";

// 处理添加URL的请求
export async function handleAddUrl(request: Request, env: Env) {
    try {
        const { url, schedule_time } = await request.json();

        // 验证输入
        if (!url || !schedule_time) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        // 验证URL格式
        try {
            new URL(url);
        } catch {
            return new Response(
                JSON.stringify({ error: "Invalid URL format" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.addUrl(url, schedule_time);

        if (success) {
            return new Response(
                JSON.stringify({ message: "URL added successfully" }),
                { status: 201, headers: { "Content-Type": "application/json" } }
            );
        } else {
            return new Response(
                JSON.stringify({ error: "Failed to add URL" }),
                { status: 500, headers: { "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error in handleAddUrl:", error);
        return new Response(
            JSON.stringify({ error: "Internal server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}

// 处理更新URL的请求
export async function handleUpdateUrl(request: Request, env: Env) {
    try {
        const { id, url, schedule_time } = await request.json();

        if (!id || !url || !schedule_time) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        // 验证URL格式
        try {
            new URL(url);
        } catch {
            return new Response(
                JSON.stringify({ error: "Invalid URL format" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.updateUrl(id, url, schedule_time);

        if (success) {
            return new Response(
                JSON.stringify({ message: "URL updated successfully" }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            );
        } else {
            return new Response(
                JSON.stringify({ error: "Failed to update URL" }),
                { status: 500, headers: { "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error in handleUpdateUrl:", error);
        return new Response(
            JSON.stringify({ error: "Internal server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}

// 处理删除URL的请求
export async function handleDeleteUrl(request: Request, env: Env) {
    try {
        const { id } = await request.json();

        if (!id) {
            return new Response(
                JSON.stringify({ error: "Missing URL ID" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const db = new UrlDatabase(env.DB);
        const success = await db.deleteUrl(id);

        if (success) {
            return new Response(
                JSON.stringify({ message: "URL deleted successfully" }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            );
        } else {
            return new Response(
                JSON.stringify({ error: "Failed to delete URL" }),
                { status: 500, headers: { "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error in handleDeleteUrl:", error);
        return new Response(
            JSON.stringify({ error: "Internal server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}

// 处理获取所有URL的请求
export async function handleFetchUrls(request: Request, env: Env) {
    try {
        const db = new UrlDatabase(env.DB);
        const urls = await db.fetchAllUrls();

        return new Response(JSON.stringify(urls), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("Error in handleFetchUrls:", error);
        return new Response(
            JSON.stringify({ error: "Internal server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}

// 处理获取单个URL的请求
export async function handleGetUrl(request: Request, env: Env) {
    try {
        const url = new URL(request.url);
        const id = parseInt(url.searchParams.get("id") || "");

        if (!id) {
            return new Response(
                JSON.stringify({ error: "Missing URL ID" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        const db = new UrlDatabase(env.DB);
        const urlEntry = await db.getUrlById(id);

        if (urlEntry) {
            return new Response(JSON.stringify(urlEntry), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            });
        } else {
            return new Response(
                JSON.stringify({ error: "URL not found" }),
                { status: 404, headers: { "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        console.error("Error in handleGetUrl:", error);
        return new Response(
            JSON.stringify({ error: "Internal server error" }),
            { status: 500, headers: { "Content-Type": "application/json" } }
        );
    }
}
