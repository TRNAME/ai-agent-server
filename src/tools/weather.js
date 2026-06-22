const weatherData = {
    "北京": "晴天，25°C，适宜出行",
    "上海": "小雨，22°C，记得带伞",
    "广州": "多云，28°C，体感舒适",
    "深圳": "晴天，30°C，注意防晒",
    "杭州": "阴天，23°C，微风"
};

export async function getWeather(city) {
    await new Promise(r => setTimeout(r, 300)); // 模拟网络延迟

    return weatherData[city] || `未找到"${city}"的天气信息，目前支持：${Object.keys(weatherData).join("、")}`;
}

export const weatherToolSchema = {
    name: "getWeather",
    description: "查询指定城市的天气情况",
    parameters: {
        type: "object",
        properties: {
            city: {
                type: "string",
                description: "城市名称，如北京、上海、广州"
            }
        },
        required: ["city"]
    }
};