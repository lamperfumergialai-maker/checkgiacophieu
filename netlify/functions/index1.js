exports.handler = async function(event, context) {
    const symbols = ["HPG", "MBB", "VPB", "TCB", "MWG", "SSI", "VIX", "VCI"];
    const headers = { "User-Agent": "Mozilla/5.0" };

    let vnindex = 0;
    let stocks = {};

    try {
        // 1. Lấy điểm VN-Index
        const resVni = await fetch("https://vndirect.com.vn", { headers });
        const dataVni = await resVni.json();
        if (dataVni.data && dataVni.data.length > 0) {
            vnindex = parseFloat(dataVni.data[0].close);
        }

        // 2. Lấy giá các mã cổ phiếu
        const urlStocks = `https://vndirect.com.vn{symbols.join(",")}&size=${symbols.length}`;
        const resStocks = await fetch(urlStocks, { headers });
        const dataStocks = await resStocks.json();
        if (dataStocks.data) {
            dataStocks.data.forEach(item => {
                stocks[item.code] = parseFloat(item.close || 0);
            });
        }
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Lỗi lấy dữ liệu thị trường" })
        };
    }

    // Trả dữ liệu JSON về cho index.html
    return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            updated_at: new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
            vnindex: vnindex,
            stocks: stocks
        })
    };
};
