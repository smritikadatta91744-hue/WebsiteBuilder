const openRouterUrl = "https://openrouter.ai/api/v1/chat/completions"
const model = "deepseek/deepseek-chat"

const createProviderError = (message, statusCode = 502) => {
    const error = new Error(message)
    error.statusCode = statusCode
    return error
}

export const generateResponse = async (prompt) => {
    if (!process.env.OPENROUTER_API_KEY) {
        throw createProviderError("AI service is not configured. Add OPENROUTER_API_KEY to the server environment.", 503)
    }

    let response
    try {
        response = await fetch(openRouterUrl, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages: [
                    { role: "system", content: "Return only valid raw JSON." },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.2,
            }),
            signal: AbortSignal.timeout(120000),
        })
    } catch (error) {
        const timedOut = error.name === "TimeoutError" || error.name === "AbortError"
        throw createProviderError(
            timedOut
                ? "The AI request timed out. Please try again."
                : "Could not reach the AI service. Check the server's internet connection and try again.",
            timedOut ? 504 : 502
        )
    }

    if (!response.ok) {
        const serviceMessages = {
            401: "The AI service rejected its API key. Check OPENROUTER_API_KEY.",
            403: "The AI service denied this request. Check the OpenRouter account and model access.",
            402: "The OpenRouter account has insufficient credits.",
            429: "The AI service is rate limited. Please try again shortly.",
        }
        const statusCode = response.status === 429 ? 503 : 502
        throw createProviderError(
            serviceMessages[response.status] || `The AI service returned an error (HTTP ${response.status}).`,
            statusCode
        )
    }

    let data
    try {
        data = await response.json()
    } catch {
        throw createProviderError("The AI service returned an unreadable response.")
    }

    const content = data?.choices?.[0]?.message?.content
    if (typeof content !== "string" || !content.trim()) {
        throw createProviderError("The AI service returned an empty response.")
    }

    return content
}
