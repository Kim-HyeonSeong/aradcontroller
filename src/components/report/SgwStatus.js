import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportSgwStsCmd from '../bulk_cmd/convert/report/ConvertReportSgwStatusCmd';
import React, { useEffect, useRef, useState } from 'react';

const defaultChartOptions = {
    title: {
        text: 'SGW Tunnel Status',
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
    colors: ['#000075', '#d50000'],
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

const SgwStatus = ({printRef, chartInstRef}) => {
    const chartRef = useRef(null);
    const [chartOptions, setChartOptions] = useState(defaultChartOptions);
    const [sgwData, setSgwData] = useState([]);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const setDefaultChart = () => {
        setChartOptions(defaultChartOptions);
    };

    const makeReportData = async () => {
        unsetChart();
        await getSgwData();
    }

    const unsetChart = () => {
        if (chartInstRef.current) {
            chartInstRef.current.destroy();
            chartInstRef.current = null;
        }
        setChartRendered(false);
    };

    const getSgwData = async () => {
        let cmd = CvtReportSgwStsCmd.getReportSgwStatusToBulkCmd('TOTAL', null);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateSgwShowData(ret.data);
        updateChartShowData(ret.data);
        renderChart();
    }

    const renderChart = () => {
        setChartRendered(true);
        const options = { ...chartOptions };

        // series와 xaxis.categories가 항상 배열인지 확인
        if (!Array.isArray(options.series)) options.series = [];
        if (!options.xaxis) options.xaxis = {};
        if (!Array.isArray(options.xaxis.categories)) options.xaxis.categories = [];

        if (chartInstRef.current) {
            chartInstRef.current.destroy();
        }
        chartInstRef.current = new ApexCharts(chartRef.current, options);
        chartInstRef.current.render();
    }

    const updateSgwShowData = (recvData) => {
        let dummySgwData = [];

        if (recvData === null) {
            setSgwData(dummySgwData);
            return;
        }

        dummySgwData.push(buildShowSgw('Total', recvData.total));

        if (recvData.sgw_list.length > 0) {
            for (let sgw of recvData.sgw_list) {
                let temp = buildShowSgw(sgw.name, sgw);
                dummySgwData.push(temp);
            }
        }

        setSgwData(dummySgwData);
    }

    const updateChartShowData = (recvData) => {
        let yshow = false;
        let sgw_list = [];

        if (recvData != null) {
            yshow = true;
            sgw_list = recvData.sgw_list;
        }

        setChartXnY(yshow, sgw_list);
    }

    const setChartXnY = (yshow, sgw_list) => {
        let options = { ...chartOptions };

        let names = buildShowChartX(sgw_list);
        if (names.length < 15) {
            names = names.concat(Array(15 - names.length).fill(''));
        }
        options.xaxis.categories = names;

        let series = buildShowChartY(sgw_list);
        options.series = Array.isArray(series) ? series : [];

        setChartOptions(options);
    }

    const buildShowSgw = (name, info) => {
        let stsStr = '';
        if (name === 'Total') {
            stsStr = Number(info.count);
        } else if (info.alive === 1) {
            stsStr = 'ON';
        } else if (info.alive !== 1) {
            stsStr = 'OFF';
        }

        let temp = {};
        temp.name = name;
        temp.status = stsStr;
        temp.tnl_up_cnt = info.up_count;
        temp.tnl_down_cnt = info.down_count;
        return temp;
    }

    const buildShowChartX = (sgw_list) => {
        let names = [];
        if (sgw_list.length > 0) {
            for (let sgw of sgw_list) {
            names.push(sgw.name);
            }
        }

        return names;
    }

    const buildShowChartY = (sgw_list) => {
        let series = [];
        let data_up = [];
        let data_down = [];

        if (sgw_list.length > 0) {
            for (let sgw of sgw_list) {
                data_up.push(sgw.up_count);
                data_down.push(sgw.down_count);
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
        if (chartRendered === true && chartOptions) {
            renderChart();
        } else {
            unsetChart();
        }
    }, [chartOptions, chartRendered]);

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
                                            작성 대상 : 집선장치(S-GW) 현황
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="sgwBarChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: 'auto', padding: '8px 12px' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>집선장치(S-GW) 현황</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell rowSpan={2} align="left">Name</TableCell>
                                                        <TableCell rowSpan={2} align="left" sx={{ borderLeft: '1px solid #ccc' }}>통신 현황</TableCell>
                                                        <TableCell colSpan={2} align="center" sx={{ borderLeft: '1px solid #ccc' }}>터널 현황</TableCell>
                                                    </TableRow>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>UP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>DOWN</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {sgwData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.name}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.status}</TableCell>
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

export default SgwStatus;
