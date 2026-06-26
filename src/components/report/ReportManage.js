import { Box, Card, Fab, styled, Tab, Tabs } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import SwipeableViews from 'react-swipeable-views';
import PgwOperationStatus from './PgwOperationStatus';
import IotOperationStatus from './IotOperationStatus';
import SgwStatus from './SgwStatus';
import PgwStatus from './PgwStatus';
import IotStatus from './IotStatus';
import UnauthStatus from './UnauthStatus';

const StyledTabs = styled((props) => (
    <Tabs
        {...props}
        TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }}
    />
    ))({
    '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        top: '36px',
    },
    '& .MuiTabs-indicatorSpan': {
        maxWidth: '70%',
        width: '100%',
        backgroundColor: 'white',
        height:'2px'
    },
});
  
const StyledTab = styled((props) => <Tab disableRipple {...props} />)(
    ({ theme }) => ({
        textTransform: 'none',
        fontWeight: 450,
        fontSize: theme.typography.pxToRem(15),
        color: '#ACACAC',
        minHeight: '38px', // 탭의 최소 높이 설정
        padding: '8px 16px',
        '&.Mui-selected': {
            color: 'white',
            backgroundColor: '#171C61', // 선택된 탭의 배경색 설정
        },
        '&.Mui-focusVisible': {
            backgroundColor: '#171C61',
        },
    }),
);


const ReportManage = () => {
    const printRef = useRef();
    const chartInstRef = useRef();
    const chartInstRef2 = useRef(null);
    const chartInstRef3 = useRef(null);
    const chartInstRef4 = useRef(null);
    const chartInstRef5 = useRef(null);
    const chartInstRef6 = useRef(null);
    const [value, setValue] = useState(0);
            
    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleChangeIndex = (index) => {
        setValue(index);
    };
 
    const printContent = async () => {
        const printableArea = printRef.current;
        // 이하 동일
        if (!printableArea) {
            console.error('Printable content area not found.');
            alert('인쇄할 내용을 찾을 수 없습니다.');
            return;
        }

        // 인쇄용 콘텐츠의 복제본을 생성합니다.
        const contentToPrint = printableArea.cloneNode(true);

        // 추가: 헤더를 이미지로 변환
        const headerEl = document.getElementById('reportHeader');
        const canvas = await html2canvas(headerEl, { scale: 2 }); // scale=2로 하면 화질 개선
        const headerImg = `<img src="${canvas.toDataURL(
            'image/png'
        )}" style="max-width:100%; height:auto;" />`;

        // 추가: 헤더를 이미지로 대체
        const headerDiv = contentToPrint.querySelector('#reportHeader');
        if (headerDiv) {
            headerDiv.innerHTML = headerImg;
        }

        // 탭별 차트 id와 타이틀 설정
        let chartId = '';
        let printTitle = '';
        let chartIds = [];
        let chartRefs = [];
        
        if (value === 0) {
            chartId = '#dvcLineChart';
            printTitle = '단말장치(P-GW) 운영 현황';
        } else if (value === 1) {
            chartId = '#iotLineChart';
            printTitle = 'IoT Device(Client) 운영 현황';
        } else if (value === 2) {
            chartId = '#logLineChart';
            printTitle = '비인가 CLIENT 현황 TOP5';
        } else if (value === 3) {
            chartId = '#sgwLineChart';
            printTitle = '집선장치(S-GW) 현황';
        } else if (value === 4) {
            chartIds = [
                '#pgwBarChart',
                '#pgwBarChart2',
                '#pgwBarChart3',
                '#tnlBarChart',
                '#tnlBarChart2',
                '#tnlBarChart3'
            ];
            chartRefs = [
                chartInstRef,
                chartInstRef2,
                chartInstRef3,
                chartInstRef4,
                chartInstRef5,
                chartInstRef6
            ];
            printTitle = '단말장치(P-GW) 현황';
        } else if (value === 5) {
            chartIds = [
                '#iotBarChart',
                '#iotBarChart2',
                '#iotBarChart3',
            ];
            chartRefs = [
                chartInstRef,
                chartInstRef2,
                chartInstRef3,
            ];
            printTitle = '디바이스(CLIENT) 연동 현황';
        }

        const hasChartData = (chartRef) => {
            if (!chartRef || !chartRef.current) return false;
            
            try {
                const chartOptions = chartRef.current.w.config;
                const series = chartOptions.series;
                
                // 시리즈가 없거나 빈 배열인 경우
                if (!series || !Array.isArray(series) || series.length === 0) {
                    return false;
                }
                
                // 모든 시리즈의 데이터가 비어있는지 확인
                const hasData = series.some(serie => 
                    serie.data && Array.isArray(serie.data) && 
                    serie.data.length > 0 && 
                    serie.data.some(value => value !== null && value !== undefined && value !== 0)
                );
                
                return hasData;
            } catch (error) {
                console.log('차트 데이터 확인 중 오류:', error);
                return false;
            }
        };

        if (value !== 4 && value !== 5) {
            // 단일 차트 처리
            if (chartInstRef.current && hasChartData(chartInstRef)) {
                try {
                    const dataURI = await chartInstRef.current.dataURI();
                    const chartImg = `<img src="${dataURI.imgURI}" style="max-width:100%; height:auto;" />`;
                    const chartDiv = contentToPrint.querySelector(chartId);
                    if (chartDiv) {
                        chartDiv.innerHTML = chartImg;
                    }
                } catch (error) {
                    console.log('차트 변환 실패, 차트 영역 숨김:', chartId);
                    const chartDiv = contentToPrint.querySelector(chartId);
                    if (chartDiv) {
                        chartDiv.style.display = 'none';
                    }
                }
            } else {
                // 데이터가 없으면 차트 영역 숨기기
                const chartDiv = contentToPrint.querySelector(chartId);
                if (chartDiv) {
                    chartDiv.style.display = 'none';
                }
            }
        } else if (value === 4 || value === 5) {
            // 다중 차트 처리
            for (let i = 0; i < chartIds.length; i++) {
                console.log('Processing chart:', chartIds[i], chartRefs[i]);
                if (chartRefs[i] && chartRefs[i].current && hasChartData(chartRefs[i])) {
                    try {
                        const dataURI = await chartRefs[i].current.dataURI();
                        const chartImg = `<img src="${dataURI.imgURI}" style="max-width:100%; height:auto;" />`;
                        const chartDiv = contentToPrint.querySelector(chartIds[i]);
                        if (chartDiv) {
                            chartDiv.innerHTML = chartImg;
                        }
                    } catch (error) {
                        console.log('차트 변환 실패, 차트 영역 숨김:', chartIds[i]);
                        const chartDiv = contentToPrint.querySelector(chartIds[i]);
                        if (chartDiv) {
                            chartDiv.style.display = 'none';
                        }
                    }
                } else {
                    // 데이터가 없으면 차트 영역 숨기기
                    const chartDiv = contentToPrint.querySelector(chartIds[i]);
                    if (chartDiv) {
                        chartDiv.style.display = 'none';
                    }
                }
            }
        }

        // 추가: 차트를 이미지로 대체
        // if (value !== 4 && value !== 5 && chartInstRef.current) {
        //     const dataURI = await chartInstRef.current.dataURI();
        //     const chartImg = `<img src="${dataURI.imgURI}" style="max-width:100%; height:auto;" />`;
        //     const chartDiv = contentToPrint.querySelector(chartId);
        //     if (chartDiv) {
        //         chartDiv.innerHTML = chartImg;
        //     }
        // } else {
        //     for (let i = 0; i < chartIds.length; i++) {
        //         if (chartRefs[i] && chartRefs[i].current) {
        //             const dataURI = await chartRefs[i].current.dataURI();
        //             const chartImg = `<img src="${dataURI.imgURI}" style="max-width:100%; height:auto;" />`;
        //             const chartDiv = contentToPrint.querySelector(chartIds[i]);
        //             if (chartDiv) {
        //                 chartDiv.innerHTML = chartImg;
        //             }
        //         }
        //     }
        // }

        // 새로운 임시 윈도우를 엽니다.
        const printWindow = window.open('', '_blank', 'height=600,width=800');
        if (!printWindow) {
            alert(
                '팝업 차단이 활성화되어 있습니다. 팝업 차단을 해제하고 다시 시도해 주세요.'
            );
            return;
        }

        // 윈도우의 문서에 복제한 콘텐츠를 추가하고 스타일을 적용합니다.
        // const printDoc = printWindow.document;
        // printDoc.write(
        //     `<html><head><title>${printTitle}</title></head><body></body></html>`
        // );
        // printDoc.body.appendChild(contentToPrint);

        // // 현재 페이지의 스타일시트를 복사하여 새 윈도우에 적용합니다.
        // Array.from(document.styleSheets).forEach((sheet) => {
        //     try {
        //     if (sheet.href) {
        //         // 외부 스타일시트의 경우
        //         const link = document.createElement('link');
        //         link.rel = 'stylesheet';
        //         link.href = sheet.href;
        //         printDoc.head.appendChild(link);
        //     } else if (sheet.ownerNode && sheet.ownerNode.tagName === 'STYLE') {
        //         // 인라인 스타일의 경우
        //         const style = document.createElement('style');
        //         style.innerHTML = sheet.ownerNode.innerHTML;
        //         printDoc.head.appendChild(style);
        //     }
        //     } catch (e) {
        //     // CORS 문제 등으로 접근할 수 없는 스타일시트는 무시합니다.
        //     console.error('Failed to copy stylesheet:', e);
        //     }
        // });

        // // 인쇄용 스타일을 추가합니다.
        // const printStyles = document.createElement('style');
        // printStyles.innerHTML = `@media print {
        //     .MuiAppBar-root, .MuiDrawer-root, .MuiFab-root {
        //         display: none !important;
        //     }
        //     body {
        //         margin: 0 !important;
        //         padding: 0 !important;
        //     }
        //     #printable-content {
        //         width: 100%;
        //     }
        //     .MuiCard-root {
        //         box-shadow: none !important;
        //         border: none !important;
        //     }
        //     .printable-card {
        //         page-break-inside: avoid;
        //     }
        //     .MuiTabs-root {
        //         display: none !important;
        //     }
        //     .MuiFab-root {
        //         display: none !important;
        //     }
        // }`;

        // printDoc.head.appendChild(printStyles);

        // // 로드 대기 후 인쇄
        // setTimeout(() => {
        //     printWindow.print();
        //     printWindow.onafterprint = () => {
        //     printWindow.close();
        //     };
        // }, 500); // 스타일 로드를 위한 약간의 지연

        const printDoc = printWindow.document;
        printDoc.write(`
            <html>
                <head>
                    <title>${printTitle}</title>
                    <meta charset="utf-8">
                    <style>
                        /* 기본 리셋 스타일 */
                        * {
                            box-sizing: border-box;
                        }
                        body {
                            margin: 0 !important;
                            padding: 20px !important;
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
                            line-height: 1.4;
                        }
                        /* 테이블 기본 스타일 */
                        table {
                            width: 100% !important;
                            border-collapse: collapse !important;
                            margin: 10px 0 !important;
                        }
                        th, td {
                            border: 1px solid #ddd !important;
                            padding: 8px !important;
                            text-align: left !important;
                            font-size: 12px !important;
                        }
                        th {
                            background-color: #fefefe !important;
                            font-weight: bold !important;
                        }
                        /* 차트 컨테이너 */
                        img {
                            max-width: 100% !important;
                            height: auto !important;
                            display: block !important;
                            margin: 10px 0 !important; /* 차트 위아래 여백 축소 */
                        }
                        /* 차트 컨테이너 스타일 */
                        div[id*="Chart"], .chart-container {
                            margin: 10px 0 !important; /* 차트 컨테이너 여백 축소 */
                            padding: 0 !important;
                        }
                        /* 페이지 여백 제거 */
                        .MuiBox-root, .MuiCard-root {
                            margin: 0 !important;
                            padding: 10px !important;
                        }
                        /* 불필요한 공백 제거 */
                        br {
                            display: none !important;
                        }
                        /* 섹션 간격 조정 */
                        .chart-section {
                            margin: 15px 0 !important;
                            padding: 0 !important;
                        }
                        /* 제목과 차트 간격 줄이기 */
                        h1, h2, h3, h4, h5, h6 {
                            margin: 10px 0 5px 0 !important;
                        }
                        /* 전체적인 간격 줄이기 */
                        div {
                            margin: 0 !important;
                        }
                        /* 특정 컨테이너 여백 제거 */
                        [class*="MuiContainer"], [class*="MuiGrid"] {
                            margin: 0 !important;
                            padding: 0 !important;
                        }
                    </style>
                </head>
                <body></body>
            </html>
        `);
        
        printDoc.body.appendChild(contentToPrint);

        // 현재 페이지 스타일 복사 (개선된 방식)
        const promises = [];
        Array.from(document.styleSheets).forEach((sheet) => {
            try {
                if (sheet.href && !sheet.href.includes('googleapis')) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = sheet.href;
                    printDoc.head.appendChild(link);
                    
                    // 로딩 완료 대기
                    promises.push(new Promise((resolve) => {
                        link.onload = resolve;
                        link.onerror = resolve; // 에러 시에도 계속 진행
                        setTimeout(resolve, 1000); // 최대 1초 대기
                    }));
                }
            } catch (e) {
                console.error('Failed to copy stylesheet:', e);
            }
        });

        // 모든 스타일시트 로딩 완료 후 인쇄
        Promise.all(promises).then(() => {
            setTimeout(() => {
                printWindow.print();
                printWindow.onafterprint = () => {
                    printWindow.close();
                };
            }, 1000); // 추가 대기 시간
        });
    };
    
    return (
        <div style={{margin:'15px'}}>
            <Card>
                <StyledTabs
                    value={value}
                    onChange={handleChange}
                    aria-label="styled tabs example"
                    variant="scrollable"           // 스크롤 가능하게
                    scrollButtons="auto"           // 좌우 화살표 자동 표시
                    sx={{ borderBottom: 1, borderColor: 'divider', minHeight: 'unset' }}
                >
                    <StyledTab label="단말장치(P-GW) 운영 현황" />
                    <StyledTab label="IOT DEVICE(CLIENT) 운영 현황" />
                    <StyledTab label="비인가 CLIENT 현황 TOP5" />
                    <StyledTab label="집선장치(S-GW) 현황" />
                    <StyledTab label="단말장치(P-GW) 현황" />
                    <StyledTab label="디바이스(CLIENT)연동 현황" />
                </StyledTabs>
                <Box>
                    <SwipeableViews
                        index={value}
                        onChangeIndex={handleChangeIndex}
                        enableMouseEvents
                        disabled  // 드래그 기능 비활성화
                        style={{ maxWidth: 'auto'}}
                        containerStyle={{ maxWidth: 'auto' }} // 추가된 부분
                    >
                        <div style={{ overflow:'hidden' }}>{value === 0 && <PgwOperationStatus printRef={printRef} chartInstRef={chartInstRef} />}</div>
                        <div style={{ overflow:'hidden' }}>{value === 1 && <IotOperationStatus printRef={printRef} chartInstRef={chartInstRef} />}</div>
                        <div style={{ overflow:'hidden' }}>{value === 2 && <UnauthStatus printRef={printRef} chartInstRef={chartInstRef} />}</div>
                        <div style={{ overflow:'hidden' }}>{value === 3 && <SgwStatus printRef={printRef} chartInstRef={chartInstRef} />}</div>
                        <div style={{ overflow:'hidden' }}>{value === 4 && <PgwStatus printRef={printRef} 
                            chartInstRef={chartInstRef} chartInstRef2={chartInstRef2}
                            chartInstRef3={chartInstRef3} chartInstRef4={chartInstRef4}
                            chartInstRef5={chartInstRef5} chartInstRef6={chartInstRef6} 
                        />}</div>
                        <div style={{ overflow:'hidden' }}>{value === 5 && <IotStatus printRef={printRef} 
                        chartInstRef={chartInstRef} chartInstRef2={chartInstRef2} chartInstRef3={chartInstRef3}/>}</div>
                    </SwipeableViews>
                </Box>
            </Card>
            <Fab
                color="primary"
                aria-label="print"
                onClick={printContent}
                sx={{
                    position: 'fixed',
                    bottom: 70,
                    right: 40,
                    zIndex: 2000,
                    backgroundColor: '#171C61', '&:hover': { backgroundColor: '#383C77' }
                }}
            >
                <PrintIcon />
            </Fab>
        </div>
    );
};

export default ReportManage;
