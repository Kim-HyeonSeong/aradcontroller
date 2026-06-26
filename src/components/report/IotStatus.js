import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportIotStsCmd from '../bulk_cmd/convert/report/ConvertReportIotDeviceStatusCmd';
import React, { useEffect, useRef, useState } from 'react';


const pgwOptions = {
    title: {
        text: 'PGW Group Device(Client) Status',
        align: 'left',
    },
    chart: {
        type: 'bar',
        height: 350,
        stacked: true,
        background: '#eeeeee',
        toolbar: { show: false },
        zoom: { enabled: true },
    },
    responsive: [
        {
            breakpoint: 480,
            options: {
                legend: {
                    position: 'bottom',
                    offsetX: -10,
                    offsetY: 0,
                },
            },
        },
    ],
    colors: ['#000075', '#d50000', '#808080'], // 색상 추가
    series: [{ name: 'Default', data: [] }],
    xaxis: {
        categories: [],
    },
    yaxis: {
        show: true,
        labels: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
        tickAmount: undefined, // 자동으로 적절한 간격 설정
        forceNiceScale: true, // 보기 좋은 스케일로 조정
    },
    legend: {
        position: 'top',
        floating: true,
        offsetY: -20,
        offsetX: 0,
    },
    fill: {
        opacity: 1,
    },
    dataLabels: { enabled: true },
    plotOptions: {
        bar: {
            horizontal: false,
            columnWidth: '30px',
            borderRadius: 0,
            borderRadiusApplication: 'end',
            borderRadiusWhenStacked: 'last',
            dataLabels: {
                total: {
                    enabled: true,
                    style: {
                        fontSize: '13px',
                        fontWeight: 900,
                    },
                    formatter: function (val) {
                        if (val) {
                            return 'T: ' + String(val);
                        } else {
                            return '';
                        }
                    },
                },
            },
        },
    },
    grid: {
        padding: {
            left: 30,
            right: 30,
        },
    },
    tooltip: {
        y: {
            formatter: function (val) {
                return Number(val).toFixed(0); // 소수점 제거
            },
        },
    },
};

const pgwOptions2 = JSON.parse(JSON.stringify(pgwOptions));
const pgwOptions3 = JSON.parse(JSON.stringify(pgwOptions));


const IotStatus = ({printRef, chartInstRef, chartInstRef2, chartInstRef3}) => {
    const chartRef = useRef(null);
    const chartRef2 = useRef(null);
    const chartRef3 = useRef(null);
    const [dvcgData, setDvcgData] = useState([]);
    const [pgwBarChartOptions, setPgwBarChartOptions] = useState(pgwOptions);
    const [pgwBarChartOptions2, setPgwBarChartOptions2] = useState(pgwOptions2);
    const [pgwBarChartOptions3, setPgwBarChartOptions3] = useState(pgwOptions3);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const [showPgwChart2, setShowPgwChart2] = useState(false);
    const [showPgwChart3, setShowPgwChart3] = useState(false);

    const setDefaultChart = () => {
        setPgwBarChartOptions(pgwOptions);
        setPgwBarChartOptions2(pgwOptions2);
        setPgwBarChartOptions3(pgwOptions3);
    };

    const makeReportData = async () => {
        unsetChart();
        await getDvcgData();
    }

    const unsetChart = () => {
        setChartRendered(false);
        if (chartInstRef.current) {
            chartInstRef.current.destroy();
            chartInstRef.current = null;
        }
        if (chartInstRef2.current) {
            chartInstRef2.current.destroy();
            chartInstRef2.current = null;
        }
        if (chartInstRef3.current) {
            chartInstRef3.current.destroy();
            chartInstRef3.current = null;
        }
    }

    const getDvcgData = async () => {
        let cmd = CvtReportIotStsCmd.getReportIotStatusToBulkCmd('COUNT', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateDvcgShowData(ret.data);
        updateChartShowData(ret.data);
        renderChart();
    }

    const renderChart = () => {
        setChartRendered(true);
        const pgwBarOptions = { ...pgwBarChartOptions };
        const pgwBarOptions2 = { ...pgwBarChartOptions2 };
        const pgwBarOptions3 = { ...pgwBarChartOptions3 };

        // series와 xaxis.categories가 항상 배열인지 확인
        if (!Array.isArray(pgwBarOptions.series)) pgwBarOptions.series = [];
        if (!pgwBarOptions.xaxis) pgwBarOptions.xaxis = {};
        if (!Array.isArray(pgwBarOptions.xaxis.categories)) pgwBarOptions.xaxis.categories = [];

        if (chartInstRef.current) {
            chartInstRef.current.destroy();
        }
        chartInstRef.current = new ApexCharts(chartRef.current, pgwBarOptions);
        chartInstRef.current.render();

        if (showPgwChart2) {
            if (!Array.isArray(pgwBarOptions2.series)) pgwBarOptions2.series = [];
            if (!pgwBarOptions2.xaxis) pgwBarOptions2.xaxis = {};
            if (!Array.isArray(pgwBarOptions2.xaxis.categories)) pgwBarOptions2.xaxis.categories = [];

            if (chartInstRef2.current) {
                chartInstRef2.current.destroy();
            }
            chartInstRef2.current = new ApexCharts(chartRef2.current, pgwBarOptions2);
            chartInstRef2.current.render();
        }

        if (!showPgwChart3) {
            if (!Array.isArray(pgwBarOptions3.series)) pgwBarOptions3.series = [];
            if (!pgwBarOptions3.xaxis) pgwBarOptions3.xaxis = {};
            if (!Array.isArray(pgwBarOptions3.xaxis.categories)) pgwBarOptions3.xaxis.categories = [];

            if (chartInstRef3.current) {
                chartInstRef3.current.destroy();
            }
            chartInstRef3.current = new ApexCharts(chartRef3.current, pgwBarOptions3);
            chartInstRef3.current.render();
        }
    }

    const updateDvcgShowData = (recvData) => {
        let dummyDvcgData = [];

        if (recvData === null) {
            setDvcgData(dummyDvcgData);
        }

        dummyDvcgData.push(buildShowDvcg('Total', recvData.total));

        if (recvData.device_group_list && recvData.device_group_list.length > 0) {
            for (let dvcg of recvData.device_group_list) {
            let temp = buildShowDvcg(dvcg.name, dvcg);
                dummyDvcgData.push(temp);
            }
        }

        setDvcgData(dummyDvcgData);
    }

    const updateChartShowData = (recvData) => {
        let yshow = false;
        let dvcg_list = [];

        if (recvData != null) {
            yshow = true;
            dvcg_list = recvData.device_group_list;
        }

        setChartXnY(yshow, dvcg_list);

        if (showPgwChart3) {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status (1/3)' } }));
            setPgwBarChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status (2/3)' } }));
            setPgwBarChartOptions3(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status (3/3)' } }));
        } else if (showPgwChart2) {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status (1/2)' } }));
            setPgwBarChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status (2/2)' } }));
        } else {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group Device(Client) Status' } }));
        }
    }

    const setChartXnY = (yshow, dvcg_list) => {
        let categories1 = [];
        let categories2 = [];
        let categories3 = [];
        let names = buildShowChartX(dvcg_list);
        for (let idx = 0; idx < names.length; idx++) {
            if (idx < 15) {
                categories1.push(names[idx]);
            } else if (idx < 30) {
                categories2.push(names[idx]);
            } else {
                categories3.push(names[idx]);
            }
        }

        categories1 = categories1.concat(Array(15 - categories1.length).fill(''));
        categories2 = categories2.concat(Array(15 - categories2.length).fill(''));

        if (categories3.length < 15) {
            categories3 = categories3.concat(
            Array(15 - categories3.length).fill('')
            );
        }

        setPgwBarChartOptions(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories1 } }));
        setPgwBarChartOptions2(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories2 } }));
        setPgwBarChartOptions3(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories3 } }));

        // update series
        let series1 = [
            {
                name: 'ALIVE',
                data: [],
            },
            {
                name: 'DEAD',
                data: [],
            },
            {
                name: 'No_MON',
                data: [],
            },
        ];

        let series2 = JSON.parse(JSON.stringify(series1));
        let series3 = JSON.parse(JSON.stringify(series1));
        let series = buildShowChartY(dvcg_list);

        for (let idx = 0; idx < series[0].data.length; idx++) {
            if (idx < 15) {
                series1[0].data.push(series[0].data[idx]);
                series1[1].data.push(series[1].data[idx]);
                series1[2].data.push(series[2].data[idx]);
            } else if (idx < 30) {
                series2[0].data.push(series[0].data[idx]);
                series2[1].data.push(series[1].data[idx]);
                series2[2].data.push(series[2].data[idx]);
                setShowPgwChart2(true);
            } else {
                series3[0].data.push(series[0].data[idx]);
                series3[1].data.push(series[1].data[idx]);
                series3[2].data.push(series[2].data[idx]);
                setShowPgwChart3(true);
            }
        }
        setPgwBarChartOptions(prev => ({ ...prev, series: series1 }));
        setPgwBarChartOptions2(prev => ({ ...prev, series: series2 }));
        setPgwBarChartOptions3(prev => ({ ...prev, series: series3 }));
    }

    const buildShowDvcg = (name, info) => {
        let temp = {};
        temp.name = name;
        temp.iot_total =
            Number(info.alive_count) +
            Number(info.dead_count) +
            Number(info.no_monitoring_count);
        temp.iot_alive_cnt = info.alive_count;
        temp.iot_dead_cnt = info.dead_count;
        temp.iot_nomon_cnt = info.no_monitoring_count;
        return temp;
    }

    const buildShowChartX = (dvcg_list) => {
        let names = [];
        
        if (dvcg_list && dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                names.push(dvcg.name);
            }
        }

        return names;
    }

    const buildShowChartY = (dvcg_list) => {
        let data_alive = [];
        let data_dead = [];
        let data_nomon = [];
        if (dvcg_list && dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                data_alive.push(dvcg.alive_count);
                data_dead.push(dvcg.dead_count);
                data_nomon.push(dvcg.no_monitoring_count);
            }
        }
        let series = [
            {
                name: 'ALIVE',
                data: data_alive,
            },
            {
                name: 'DEAD',
                data: data_dead,
            },
            {
                name: 'No_MON',
                data: data_nomon,
            },
        ];

        return series;
    }

    useEffect(() => {
        setDefaultChart();
    }, []);
    
    useEffect(() => {
        // series에 데이터가 있을 때만 차트 생성
        if (chartRendered === true) {
            renderChart();
        } else {
            unsetChart();
        }
    }, [chartRendered]);



    return (
        <div style={{ padding:'16px' }}>
            <div style={{ width: "1000px", whiteSpace: 'nowrap', height:'auto' }}>
                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '15px' }}>
                        <Button 
                            variant="contained"
                            onClick={makeReportData}
                            sx={{ ml: 1, minWidth: '56px', padding: '4px 6px', backgroundColor: '#3F51B5', '&:hover': { backgroundColor: '#5A69BE' }}}
                        >
                            <EditNoteIcon /> 작성
                        </Button>
                    </div>
                    <Divider />
                    <div style={{ padding: '16px', minHeight: 'calc(100vh - 120px)', height:'auto' }}>
                        <div style={{ padding: '24px' }}>
                            <Card sx={{ border: '1px solid #E0E0E0', borderRadius: '8px', boxShadow: 'none' }}>
                                <CardContent ref={printRef}>
                                    <Typography id="reportHeader" sx={{ fontSize: 14, fontWeight: 'bold', backgroundColor:'#171C61', color:'#FFFFFF', padding:'8px 12px' }}>
                                        <div>
                                            작성 대상 : 디바이스(CLIENT) 연동 현황
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="iotBarChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Box id='iotBarChart2' sx={{ display: showPgwChart2 ? 'block' : 'none', padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef2} />
                                    </Box>
                                    <Box id='iotBarChart3' sx={{ display: showPgwChart3 ? 'block' : 'none', padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef3} />
                                    </Box>
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: 'auto', padding: '8px 12px' }}>
                                        {/* IoT Dead Status Lists */}
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>디바이스(CLIENT) 연동 현황</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow sx={{lineHeight:'15px'}}>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>P-GW Group Name</TableCell>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>총수량</TableCell>
                                                        <TableCell colSpan={3} align="center" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>통신 현황</TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{lineHeight:'15px'}}>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>ALIVE</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>DEAD</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>No_MON</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {dvcgData.map((item, index) => (
                                                        <TableRow key={index} sx={{ height: '28px' }}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_total}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_alive_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_dead_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.iot_nomon_cnt}</TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </Typography>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </Card>        
            </div>
            <SesstionError show={errorModal} onHide={() => setErrorModal(false)} errorMessage={errorMessage}/>
        </div>
    );
};

export default IotStatus;
