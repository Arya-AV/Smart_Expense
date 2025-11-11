import React from 'react'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const BarChart = ({ 
  data, 
  labels, 
  title, 
  height = 300,
  horizontal = false,
  colors = ['#3b82f6', '#10b981', '#f59e0b']
}) => {
  const chartData = {
    labels: labels || [],
    datasets: [{
      label: 'Amount',
      data: data || [],
      backgroundColor: colors,
      borderColor: colors.map(color => color),
      borderWidth: 1,
      borderRadius: 8,
      borderSkipped: false
    }]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: !!title,
        text: title,
        font: {
          size: 16,
          weight: 'bold'
        },
        padding: 20
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `₹${context.parsed.y.toLocaleString('en-IN')}`
          }
        }
      }
    },
    scales: {
      [horizontal ? 'x' : 'y']: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6'
        },
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString('en-IN')
          }
        }
      },
      [horizontal ? 'y' : 'x']: {
        grid: {
          display: false
        }
      }
    }
  }

  return (
    <div style={{ height }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}

export default BarChart
