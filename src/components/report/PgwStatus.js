import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportDvcStsCmd from '../bulk_cmd/convert/report/ConvertReportDeviceStatusCmd';
import React, { useEffect, useRef, useState } from 'react';

const pgwOptions = {
    title: {
        text: '',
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
const tnlOptions = JSON.parse(JSON.stringify(pgwOptions));
const tnlOptions2 = JSON.parse(JSON.stringify(pgwOptions));
const tnlOptions3 = JSON.parse(JSON.stringify(pgwOptions));

const PgwStatus = ({printRef, chartInstRef, chartInstRef2, chartInstRef3, chartInstRef4, chartInstRef5, chartInstRef6}) => {
    const chartRef = useRef(null);
    const chartRef2 = useRef(null);
    const chartRef3 = useRef(null);
    const chartRef4 = useRef(null);
    const chartRef5 = useRef(null);
    const chartRef6 = useRef(null);
    const [pgwBarChartOptions, setPgwBarChartOptions] = useState(pgwOptions);
    const [pgwBarChartOptions2, setPgwBarChartOptions2] = useState(pgwOptions2);
    const [pgwBarChartOptions3, setPgwBarChartOptions3] = useState(pgwOptions3);
    const [tnlChartOptions, setTnlChartOptions] = useState(tnlOptions);
    const [tnlChartOptions2, setTnlChartOptions2] = useState(tnlOptions2);
    const [tnlChartOptions3, setTnlChartOptions3] = useState(tnlOptions3);
    const [dvcgData, setDvcgData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const [showPgwChart2, setShowPgwChart2] = useState(false);
    const [showPgwChart3, setShowPgwChart3] = useState(false);
    const [showTnlChart2, setShowTnlChart2] = useState(false);
    const [showTnlChart3, setShowTnlChart3] = useState(false);

    const setDefaultChart = () => {
        setPgwBarChartOptions(pgwOptions);
        setPgwBarChartOptions2(pgwOptions2);
        setPgwBarChartOptions3(pgwOptions3);
        setTnlChartOptions(tnlOptions);
        setTnlChartOptions2(tnlOptions2);
        setTnlChartOptions3(tnlOptions3);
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
        if (chartInstRef4.current) {
            chartInstRef4.current.destroy();
            chartInstRef4.current = null;
        }
        if (chartInstRef5.current) {
            chartInstRef5.current.destroy();
            chartInstRef5.current = null;
        }
        if (chartInstRef6.current) {
            chartInstRef6.current.destroy();
            chartInstRef6.current = null;
        }
    }

    const getDvcgData = async () => {
        let cmd = CvtReportDvcStsCmd.getReportDvcStatusToBulkCmd('COUNT', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateDvcgShowData(ret.data);
        updateDvcChartShowData(ret.data);
        updateChartShowData(ret.data);
        renderChart();
    }

    const renderChart = () => {
        setChartRendered(true);
        const pgwBarOptions = { ...pgwBarChartOptions };
        const pgwBarOptions2 = { ...pgwBarChartOptions2 };
        const pgwBarOptions3 = { ...pgwBarChartOptions3 };
        const tnlBarOptions = { ...tnlChartOptions };
        const tnlBarOptions2 = { ...tnlChartOptions2 };
        const tnlBarOptions3 = { ...tnlChartOptions3 };


        // series와 xaxis.categories가 항상 배열인지 확인
        if (!Array.isArray(pgwBarOptions.series)) pgwBarOptions.series = [];
        if (!pgwBarOptions.xaxis) pgwBarOptions.xaxis = {};
        if (!Array.isArray(pgwBarOptions.xaxis.categories)) pgwBarOptions.xaxis.categories = [];

        if (chartInstRef.current) {
            chartInstRef.current.destroy();
        }
        chartInstRef.current = new ApexCharts(chartRef.current, pgwBarOptions);
        chartInstRef.current.render();

        if (!Array.isArray(tnlBarOptions.series)) tnlBarOptions.series = [];
        if (!tnlBarOptions.xaxis) tnlBarOptions.xaxis = {};
        if (!Array.isArray(tnlBarOptions.xaxis.categories)) tnlBarOptions.xaxis.categories = [];

        if (chartInstRef4.current) {
            chartInstRef4.current.destroy();
        }
        chartInstRef4.current = new ApexCharts(chartRef4.current, tnlBarOptions);
        chartInstRef4.current.render();



        if (showPgwChart2) {
            // series와 xaxis.categories가 항상 배열인지 확인
            if (!Array.isArray(pgwBarOptions2.series)) pgwBarOptions2.series = [];
            if (!pgwBarOptions2.xaxis) pgwBarOptions2.xaxis = {};
            if (!Array.isArray(pgwBarOptions2.xaxis.categories)) pgwBarOptions2.xaxis.categories = [];
            if (chartInstRef2.current) {
                chartInstRef2.current.destroy();
            }
            chartInstRef2.current = new ApexCharts(chartRef2.current, pgwBarOptions2);
            chartInstRef2.current.render();

            if (showTnlChart2) {
                if (!Array.isArray(tnlBarOptions2.series)) tnlBarOptions2.series = [];
                if (!tnlBarOptions2.xaxis) tnlBarOptions2.xaxis = {};
                if (!Array.isArray(tnlBarOptions2.xaxis.categories)) tnlBarOptions2.xaxis.categories = [];
                if (chartInstRef5.current) {
                    chartInstRef5.current.destroy();
                }
                chartInstRef5.current = new ApexCharts(chartRef5.current, tnlBarOptions2);
                chartInstRef5.current.render();
            }
        }

        if (showPgwChart3) {
            // series와 xaxis.categories가 항상 배열인지 확인
            if (!Array.isArray(pgwBarOptions3.series)) pgwBarOptions3.series = [];
            if (!pgwBarOptions3.xaxis) pgwBarOptions3.xaxis = {};
            if (!Array.isArray(pgwBarOptions3.xaxis.categories)) pgwBarOptions3.xaxis.categories = [];
            if (chartInstRef3.current) {
                chartInstRef3.current.destroy();
            }
            chartInstRef3.current = new ApexCharts(chartRef3.current, pgwBarOptions3);
            chartInstRef3.current.render();
            if (showTnlChart3) {
                if (!Array.isArray(tnlBarOptions3.series)) tnlBarOptions3.series = [];
                if (!tnlBarOptions3.xaxis) tnlBarOptions3.xaxis = {};
                if (!Array.isArray(tnlBarOptions3.xaxis.categories)) tnlBarOptions3.xaxis.categories = [];
                if (chartInstRef6.current) {
                    chartInstRef6.current.destroy();
                }
                chartInstRef6.current = new ApexCharts(chartRef6.current, tnlBarOptions3);
                chartInstRef6.current.render();
            }
        }
    }

    const updateDvcgShowData = (recvData) => {
        let dummyDvcgData = [];

        if (recvData === null) {
            setDvcgData(dummyDvcgData);
            return;
        }

        dummyDvcgData.push(buildShowDvcg('Total', recvData.total));

        if (recvData.device_group_list.length > 0) {
            for (let dvcg of recvData.device_group_list) {
            let temp = buildShowDvcg(dvcg.name, dvcg);
            dummyDvcgData.push(temp);
            }
        }

        setDvcgData(dummyDvcgData);
    }

    const buildShowDvcg = (name, info) => {
        let temp = {};
        temp.name = name;
        temp.dvc_total = Number(info.enable_count) + Number(info.disable_count);
        temp.dvc_on_cnt = info.alive_count;
        temp.dvc_off_cnt = info.dead_count;
        temp.dvc_disable_cnt = info.disable_count;
        temp.tnl_up_cnt = info.up_count;
        temp.tnl_down_cnt = info.down_count;
        return temp;
    }

    const updateDvcChartShowData = (recvData) => {
        let yshow = false;
        let dvcg_list = [];

        if (recvData != null) {
            yshow = true;
            dvcg_list = recvData.device_group_list;
        }

        setDvcChartXnY(yshow, dvcg_list);

        // title
        if (showPgwChart3) {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status (1/3)' } }));
            setPgwBarChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status (2/3)' } }));
            setPgwBarChartOptions3(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status (3/3)' } }));
        } else if (showPgwChart2) {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status (1/2)' } }));
            setPgwBarChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status (2/2)' } }));
        } else {
            setPgwBarChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'PGW Group PGW Status' } }));
        }
    }

    const setDvcChartXnY = (yshow, dvcg_list) => {
        let categories1 = [];
        let categories2 = [];
        let categories3 = [];
        let names = buildShowDvcChartX(dvcg_list);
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
                name: 'ON',
                data: [],
            },
            {
                name: 'OFF',
                data: [],
            },
            {
                name: '비활성',
                data: [],
            },
        ];
        let series2 = JSON.parse(JSON.stringify(series1));
        let series3 = JSON.parse(JSON.stringify(series1));
        let series = buildShowDvcChartY(dvcg_list);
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

    const buildShowDvcChartX = (dvcg_list) => {
        let names = [];
        if (dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                names.push(dvcg.name);
            }
        }
        return names;
    }

    const buildShowDvcChartY = (dvcg_list) => {
        let series = [];
        let data_on = [];
        let data_off = [];
        let data_disable = [];

        if (dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                data_on.push(dvcg.alive_count);
                data_off.push(dvcg.dead_count);
                data_disable.push(dvcg.disable_count);
            }
        }

        series = [
            {
                name: 'ON',
                data: data_on,
            },
            {
                name: 'OFF',
                data: data_off,
            },
            {
                name: '비활성',
                data: data_disable,
            },
        ];

        return series;
    }

    const updateChartShowData = (recvData) => {
        let yshow = false;

        let dvcg_list = [];

        if (recvData != null) {
            yshow = true;
            dvcg_list = recvData.device_group_list;
        }

        setChartXnY(yshow, dvcg_list);

        // title
        if (showTnlChart3) {
            setTnlChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status (1/3)' } }));
            setTnlChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status (2/3)' } }));
            setTnlChartOptions3(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status (3/3)' } }));
        } else if (showTnlChart2) {
            setTnlChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status (1/2)' } }));
            setTnlChartOptions2(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status (2/2)' } }));
        } else {
            setTnlChartOptions(prev => ({ ...prev, title: { ...prev.title, text: 'TNL Group PGW Status' } }));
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
        setTnlChartOptions(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories1 } }));
        setTnlChartOptions2(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories2 } }));
        setTnlChartOptions3(prev => ({ ...prev, xaxis: { ...prev.xaxis, categories: categories3 } }));

        // update series
        let series1 = [
            {
                name: 'UP',
                data: [],
            },
            {
                name: 'DOWN',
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
            } else if (idx < 30) {
                series2[0].data.push(series[0].data[idx]);
                series2[1].data.push(series[1].data[idx]);
                setShowTnlChart2(true);
            } else {
                series3[0].data.push(series[0].data[idx]);
                series3[1].data.push(series[1].data[idx]);
                setShowTnlChart3(true);
            }
        }
        setTnlChartOptions(prev => ({ ...prev, series: series1 }));
        setTnlChartOptions2(prev => ({ ...prev, series: series2 }));
        setTnlChartOptions3(prev => ({ ...prev, series: series3 }));
    }

    const buildShowChartX = (dvcg_list) => {
        let names = [];

        if (dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                names.push(dvcg.name);
            }
        }

        return names;
    }

    const buildShowChartY = (dvcg_list) => {
        let series = [];
        let data_up = [];
        let data_down = [];

        if (dvcg_list.length > 0) {
            for (let dvcg of dvcg_list) {
                data_up.push(dvcg.up_count);
                data_down.push(dvcg.down_count);
            }
        }

        series = [
            {
            name: 'UP',
                data: data_up,
            },
            {
            name: 'DOWN',
                data: data_down,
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
                                            작성 대상 : 단말장치(P-GW) 현황
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="pgwBarChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Box id='pgwBarChart2' sx={{ display: showPgwChart2 ? 'block' : 'none', padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef2} />
                                    </Box>
                                    <Box id='pgwBarChart3' sx={{ display: showPgwChart3 ? 'block' : 'none', padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef3} />
                                    </Box>
                                    <Box id="tnlBarChart" sx={{ marginTop: 2, padding: '0px 12px', height:'auto' }} ref={chartRef4}  />
                                    <Box id='tnlBarChart2' sx={{ display: showTnlChart2 ? 'block' : 'none',  padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef5} />
                                    </Box>
                                    <Box id='tnlBarChart3' sx={{ display: showTnlChart3 ? 'block' : 'none',  padding: '0px 12px', height:'auto' }}>
                                        <Divider sx={{ margin: '12px 0' }} />
                                        <div ref={chartRef6} />
                                    </Box>
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: 'auto', padding: '8px 12px' }}>
                                        {/* IoT Dead Status Lists */}
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>단말장치(P-GW) 현황</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow sx={{lineHeight:'15px'}}>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>P-GW Group Name</TableCell>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>총수량</TableCell>
                                                        <TableCell colSpan={3} align="center" sx={{ borderLeft: '1px solid #ccc', lineHeight:'15px' }}>통신 현황</TableCell>
                                                        <TableCell colSpan={2} align="center" sx={{ borderLeft: '1px solid #ccc' , lineHeight:'15px'}}>터널 현황</TableCell>
                                                    </TableRow>
                                                    <TableRow sx={{lineHeight:'15px'}}>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>ON</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>OFF</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>비활성</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>UP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc', lineHeight:'15px'  }}>DOWN</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {dvcgData.map((item, index) => (
                                                        <TableRow key={index} sx={{ height: '28px' }}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_total}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_on_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_off_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dvc_disable_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.tnl_up_cnt}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.tnl_down_cnt}</TableCell>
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

export default PgwStatus;
