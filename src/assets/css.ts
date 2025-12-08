/**
 * CSS 样式表
 * 职责: 生成应用的 CSS 样式代码
 */

export function getStyleCss(): string {
    return `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    padding: 20px;
}

.container {
    max-width: 900px;
    margin: 0 auto;
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    overflow: hidden;
}

header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
}

header h1 {
    font-size: 2.5rem;
    margin-bottom: 10px;
}

.subtitle {
    font-size: 1.1rem;
    opacity: 0.9;
}

main {
    padding: 40px 30px;
}

section {
    margin-bottom: 40px;
}

h2 {
    color: #333;
    margin-bottom: 20px;
    font-size: 1.5rem;
    border-bottom: 2px solid #667eea;
    padding-bottom: 10px;
}

.form-section {
    background: #f8f9fa;
    padding: 25px;
    border-radius: 8px;
}

.form-group {
    margin-bottom: 15px;
}

label {
    display: block;
    margin-bottom: 8px;
    color: #333;
    font-weight: 500;
}

input[type="url"],
input[type="text"] {
    width: 100%;
    padding: 12px 15px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 1rem;
    transition: border-color 0.3s;
}

input[type="url"]:focus,
input[type="text"]:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.btn {
    padding: 12px 30px;
    border: none;
    border-radius: 6px;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 500;
}

.btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.btn-success {
    background: #10b981;
    color: white;
}

.btn-success:hover {
    background: #059669;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.4);
}

.btn-danger {
    background: #ef4444;
    color: white;
    padding: 8px 16px;
    font-size: 0.9rem;
}

.btn-danger:hover {
    background: #dc2626;
}

.btn-edit {
    background: #3b82f6;
    color: white;
    padding: 8px 16px;
    font-size: 0.9rem;
    margin-right: 10px;
}

.btn-edit:hover {
    background: #2563eb;
}

.action-section {
    margin: 30px 0;
    text-align: center;
}

#triggerStatus {
    margin-top: 10px;
    font-size: 0.95rem;
    min-height: 20px;
}

.status-success {
    color: #10b981;
}

.status-error {
    color: #ef4444;
}

.url-list {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.url-item {
    background: #f8f9fa;
    border-left: 4px solid #667eea;
    padding: 20px;
    border-radius: 6px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: transform 0.3s, box-shadow 0.3s;
}

.url-item:hover {
    transform: translateX(5px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.url-info {
    flex: 1;
}

.url-address {
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    word-break: break-all;
}

.url-details {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 10px;
    font-size: 0.9rem;
    color: #666;
}

.detail-item {
    display: flex;
    align-items: center;
}

.detail-label {
    font-weight: 500;
    margin-right: 5px;
    color: #333;
}

.status-badge {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 4px;
    font-size: 0.85rem;
    font-weight: 600;
}

.status-pending {
    background: #fcd34d;
    color: #78350f;
}

.status-success {
    background: #d1fae5;
    color: #065f46;
}

.status-error {
    background: #fee2e2;
    color: #7f1d1d;
}

.url-actions {
    display: flex;
    gap: 10px;
    margin-left: 20px;
}

.loading {
    text-align: center;
    color: #999;
    padding: 20px;
}

.error-message {
    background: #fee2e2;
    color: #dc2626;
    padding: 12px 15px;
    border-radius: 6px;
    margin-bottom: 15px;
}

.success-message {
    background: #d1fae5;
    color: #059669;
    padding: 12px 15px;
    border-radius: 6px;
    margin-bottom: 15px;
}

footer {
    background: #f3f4f6;
    padding: 20px 30px;
    text-align: center;
    color: #999;
    font-size: 0.9rem;
    border-top: 1px solid #e5e7eb;
}

@media (max-width: 600px) {
    header h1 {
        font-size: 1.8rem;
    }

    main {
        padding: 20px;
    }

    .url-item {
        flex-direction: column;
        align-items: flex-start;
    }

    .url-actions {
        margin-left: 0;
        margin-top: 15px;
        width: 100%;
    }

    .url-actions button {
        flex: 1;
    }

    .url-details {
        grid-template-columns: 1fr;
    }
}`;
}
