import { Box, Button, Card, CardContent, Divider, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { PickersDay } from '@mui/x-date-pickers/PickersDay/PickersDay';
import { resetSearchInfo } from '../log/admin/HisAdminCommon';
import { SnackbarAlertContext } from '../../actions/SnackbarAlert';
import { applyCmd } from '../bulk_cmd/api/ApplyCmdList';
import SesstionError from '../cards/SesstionError';
import EditNoteIcon from '@mui/icons-material/EditNote';
import dayjs from 'dayjs';
import ApexCharts from 'apexcharts';
import * as CstDef from '../../commons/CstDef';
import * as CvtReportUnauthLogCmd from '../bulk_cmd/convert/report/ConvertReportUnauthLogCmd';
import React, { useContext, useEffect, useRef, useState } from 'react';

const defaultChartOptions = {
    chart: {
        toolbar: { show: false },
        height: 220,
        type: 'line',
        background: '#eeeeee',
    },
    stroke: {
        width: 2,
        curve: 'smooth',
    },
    dataLabels: { enabled: false },
    series: [],
    colors: [
        '#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe',
        '#008080', '#e6beff', '#9a6324', '#fffac8', '#800000', '#aaffc3', '#808000', '#ffd8b1', '#000075', '#808080',
        '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#800080', '#ff1493', '#00ced1', '#ff8c00',
        '#8b0000', '#2e8b57', '#4682b4', '#20b2aa', '#daa520', '#7fff00', '#dc143c', '#1e90ff', '#32cd32', '#ff4500'
    ],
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
        offsetY: 0,
        offsetX: 0,
    },
    markers: { size: 3 },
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

const UnauthStatus = ({printRef, chartInstRef}) => {
    const { dateFrom, dateTo } = resetSearchInfo();
    const chartRef = useRef(null);
    const [chartOptions, setChartOptions] = useState(defaultChartOptions);
    const [logData, setLogData] = useState([]);
    const [clientData, setClientData] = useState([]);
    const [startDay, setStartDay] = useState(dateFrom ? dayjs(dateFrom) : null);
    const [endDay, setEndDay] = useState(dateTo ? dayjs(dateTo) : null);
    const [errorModal, setErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [chartRendered, setChartRendered] = useState(false);

    const { showSnackbar } = useContext(SnackbarAlertContext); 

    const setDefaultChart = () => {
        setChartOptions(defaultChartOptions);
    };

    const handleDateChange = (newValue, id) => {
        if (id === 'start') {
            setStartDay(newValue);
        } else if (id === 'end') {
            setEndDay(newValue);
        }
    };

    const handleClear = (id, onClear) => {
        onClear();
        if (id === 'start') {
            setStartDay(null);
        } else if (id === 'end') {
            setEndDay(null);
        }

    };

    const handleToday = (id) => {
        const today = dayjs();
        if (id === 'start') {
            setStartDay(today);
        } else if (id === 'end') {
            setEndDay(today);
        }
    };

    const makeReportData = async () => {
        let searchInfo = {
            dateFrom: startDay ? startDay.format('YYYY-MM-DD') : '',
            dateTo: endDay ? endDay.format('YYYY-MM-DD') : ''
        };

        unsetChart();
        await getLogData(searchInfo);
        await onLogChart(searchInfo);
    }

    const unsetChart = () => {
        if (chartInstRef.current) {
            chartInstRef.current.destroy();
            chartInstRef.current = null;
        }
        setChartRendered(false);
    };

    const getLogData = async (searchInfo) => {
        let cmd = CvtReportUnauthLogCmd.getReportUnauthLogToBulkCmd('TOP', searchInfo);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

        updateLogShowData(ret.data);
    }

    const updateLogShowData = (recvData) => {
        let dummyLogData = [];
        if (recvData == null) {
            setClientData(dummyLogData);
            return;
        }

        // log
        if (recvData.length > 0) {
            for (let log of recvData) {
                if (dummyLogData.length >= 5) {
                    continue;
                }
                let temp = buildShowLog(log);
                dummyLogData.push(temp);
            }
        }

        setClientData(dummyLogData);
    }

    const onLogChart = async (searchInfo) => {
        let cmd = CvtReportUnauthLogCmd.getReportUnauthLogToBulkCmd('CHART', searchInfo);
        let ret = await applyCmd(cmd);

        if (ret.result !== CstDef.BULK_PROC_SUCCESS) {
            setErrorMessage(ret.msg);
            setErrorModal(true);
            return;
        }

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

    const updateChartShowData = (recvData) => {
        let yshow = false;
        let log_list = [];

        if (recvData != null) {
            yshow = true;
            log_list = recvData;
        }

        setChartXnY(yshow, log_list);
    }

    const setChartXnY = (yshow, log_list) => {
        let options = { ...chartOptions };

        let date = buildShowChartDate(log_list);
        options.xaxis = options.xaxis || {};
        options.xaxis.categories = Array.isArray(date) ? date : [];

        let series = buildShowChartSeries(log_list);
        options.series = Array.isArray(series) ? series : [];

        setChartOptions(options);
    }

    const buildShowChartDate = (log_list) => {
        let date = [];
        if (log_list.length > 0) {
            for (let data of log_list) {
            date.push(data.date);
            }
        }
        
        return date;
    }

    const buildShowChartSeries = (log_list) => {
        let series = [];
        let total = [];
        let tcp = [];
        let udp = [];
        let icmp = [];
        let other = [];

        if (log_list.length > 0) {
            for (let data of log_list) {
                total.push(data.total);
                tcp.push(data.tcp);
                udp.push(data.udp);
                icmp.push(data.icmp);
                other.push(data.other);
            }
        }
        series.push({
            name: 'Total',
            data: total,
        });
        series.push({
            name: 'TCP',
            data: tcp,
        });
        series.push({
            name: 'UDP',
            data: udp,
        });
        series.push({
            name: 'ICMP',
            data: icmp,
        });
        series.push({
            name: 'Other',
            data: other,
        });
        return series;
    }

    const buildShowLog = (log) => {
        let temp = {};
        temp.protocol = log.protocol;
        temp.src_ip = log.src_ip;
        temp.src_port = log.src_port;
        temp.dst_ip = log.dest_ip;
        temp.dst_port = log.dest_port;
        temp.connected_dvc = log.connected_device;
        temp.count = log.log_count;
        return temp;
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

    useEffect(() => {
        if (startDay && endDay && endDay.isBefore(startDay, 'day')) {
            showSnackbar('시작일이 종료일보다 늦습니다.', 'warning');
            setEndDay(null);
        }
    }, [startDay, endDay, showSnackbar]);

    return (
        <div style={{ padding:'16px' }}>
            <div style={{ width: "1000px", whiteSpace: 'nowrap', height:'auto' }}>
                <Card>
                    <div style={{ display: 'flex', alignItems: 'center', padding: '15px' }}>
                        <div>
                            기간 : &nbsp;&nbsp;
                        </div>
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={startDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'start')}
                                    format="YYYY-MM-DD"
                                    placeholder="연도-월-일"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('start', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('start')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                            &nbsp;&nbsp;~&nbsp;&nbsp;
                            <Box sx={{ position: 'relative' }}>
                                <DatePicker
                                    value={endDay}
                                    onChange={(newValue) => handleDateChange(newValue, 'end')}
                                    format="YYYY-MM-DD"
                                    slots={{
                                        actionBar: ({ onClear }) => (
                                            <>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div></div>
                                                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0px 15px'}}>
                                                    <Button onClick={() => handleClear('end', onClear)}>삭제</Button>
                                                    <Button onClick={() => handleToday('end')}>오늘</Button>
                                                </div>
                                            </>
                                        ),
                                        day: (props) => (
                                        <PickersDay {...props} />
                                        )
                                    }}
                                    slotProps={{
                                        textField: {
                                            variant: "standard", // 아래쪽만 테두리
                                            placeholder:"연도-월-일",
                                        },
                                        actionBar: {
                                            actions: ['clear']
                                        }
                                    }}
                                    sx={{
                                        width: "120px",
                                        '& .MuiOutlinedInput-input': {
                                            height: '23px',
                                            padding: '8px 14px',
                                            fontSize: '14px',
                                        },
                                        '& .MuiInputLabel-root': {
                                            top: '-5px',
                                            '&.Mui-focused': {
                                                top: '0px',
                                            },
                                            '&.MuiInputLabel-shrink': {
                                                top: '0px',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </LocalizationProvider>
                        &nbsp;&nbsp;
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
                                            작성 대상 : 비인가 Client 현황
                                        </div>
                                        <div>
                                            대상 기간 : {startDay ? startDay.format('YYYY-MM-DD') : ''} ~ {endDay ? endDay.format('YYYY-MM-DD') : ''}
                                        </div>
                                        <div>
                                            작성 일자 : {dayjs().format('YYYY-MM-DD HH:mm:ss')}
                                        </div>
                                    </Typography>
                                    <Box id="logLineChart" sx={{marginTop: 2, padding: '0px 12px', height:'auto'}} ref={chartRef}  />
                                    <Divider sx={{ margin: '12px 0' }} />
                                    <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line', minHeight: 'auto', padding: '8px 12px' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold', marginBottom: 8 }}>비인가 Client TOP 5 Lists</div>
                                            <Table size="small" sx={{ border: '1px solid #ccc', '& .MuiTableCell-root': {
                                                fontSize: '12px',
                                                fontWeight: 550,
                                            }, }}>
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Protocol</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Src IP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Src Port</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Dst IP</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>Dst Port</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>감지위치</TableCell>
                                                        <TableCell align="left" sx={{ border: '1px solid #ccc' }}>감지횟수</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {clientData.map((item, index) => (
                                                        <TableRow key={index}>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.protocol}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.src_ip}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.src_port}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dst_ip}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.dst_port}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.connected_dvc}</TableCell>
                                                            <TableCell align="left" sx={{ border: '1px solid #ccc' }}>{item.count}</TableCell>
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

export default UnauthStatus;
