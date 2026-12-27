
// Membaca dataset CSV
async function loadData() {
    const response = await fetch("dataset.csv");

    if (!response.ok) {
        throw new Error("Dataset gagal dimuat");
    }

    const csv = await response.text();
    const rows = csv.trim().split(/\r?\n/).slice(1);

    const kategori = {};
    const bulanan = {};
    const wilayah = {};

    let totalPenjualan = 0;
    let jumlahData = 0;

    // Mengolah setiap baris data
    rows.forEach(row => {
        if (!row.trim()) return;

        const kolom = row.split(";");

        const tanggal = kolom[0];
        const region = kolom[1];
        const category = kolom[2];
        const sales = Number(kolom[3].replace(",", "."));

        if (!Number.isFinite(sales)) {
            throw new Error("Nilai Sales tidak valid");
        }

        // Mengelompokkan penjualan berdasarkan kategori
        kategori[category] = (kategori[category] || 0) + sales;

        // Mengelompokkan penjualan berdasarkan wilayah
        wilayah[region] = (wilayah[region] || 0) + sales;

        // Mengubah tanggal menjadi format YYYY-MM
        const [hari, bulan, tahun] = tanggal.split("/");
        const periode = tahun + "-" + bulan.padStart(2, "0");

        bulanan[periode] = (bulanan[periode] || 0) + sales;

        totalPenjualan += sales;
        jumlahData++;
    });

    const bulanUrut = Object.keys(bulanan).sort();

    // Bar Chart
    new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: {
            labels: Object.keys(kategori).map(category =>
                category === "Office Supplies"
                    ? ["Office", "Supplies"]
                    : category
            ),
            datasets: [{
                label: "Total Penjualan",
                data: Object.values(kategori),
                backgroundColor: [
                    "#CF9EB7",
                    "#80A58A",
                    "#B8A6C8"
                ],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: {
                    ticks: {
                        autoSkip: false,
                        maxRotation: 0
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Nilai Penjualan"
                    }
                }
            }
        }
    });

    // Line Chart
    new Chart(document.getElementById("lineChart"), {
        type: "line",
        data: {
            labels: bulanUrut,
            datasets: [{
                label: "Penjualan Bulanan",
                data: bulanUrut.map(bulan => bulanan[bulan]),
                borderColor: "#A66989",
                backgroundColor: "rgba(207, 158, 183, 0.20)",
                pointBackgroundColor: "#A66989",
                pointBorderColor: "#FFFFFF",
                pointBorderWidth: 1,
                fill: true,
                tension: 0.3,
                pointRadius: 3,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            scales: {
                x: {
                    ticks: {
                        maxTicksLimit: 8,
                        autoSkipPadding: 15,
                        maxRotation: 0
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Nilai Penjualan"
                    }
                }
            }
        }
    });

    // Pie Chart
    new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: Object.keys(wilayah),
            datasets: [{
                data: Object.values(wilayah),
                backgroundColor: [
                    "#CF9EB7",
                    "#80A58A",
                    "#B8A6C8",
                    "#DBC18D"
                ],
                borderColor: "#FFFFFF",
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const persen =
                                context.raw / totalPenjualan * 100;

                            return context.label + ": " +
                                persen.toFixed(2) + "%";
                        }
                    }
                }
            }
        }
    });

    console.log("Jumlah data:", jumlahData);
    console.log("Total penjualan:", totalPenjualan);
}

loadData().catch(error => {
    console.error(error);
    alert("Dashboard gagal memuat data: " + error.message);
});
