import { useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {

  const [rates, setRates] = useState([])
  const [fromCurrency, setFromCurrency] = useState('')
  const [toCurrency, setToCurrency] = useState('')
  const [rate, setRate] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [amount, setAmount] = useState('')
  const [convertFrom, setConvertFrom] = useState('')
  const [convertTo, setConvertTo] = useState('')
  const [result, setResult] = useState(null)

  // Fetch Rates
  const fetchRates = () => {
    axios.get('http://localhost:8080/rates')
      .then(response => {
        setRates(response.data)
      })
      .catch(error => console.error(error))
  }

  useEffect(() => {
    fetchRates()
  }, [])

  // Add Rate
  const addRate = () => {
    axios.post('http://localhost:8080/rates', {
      fromCurrency,
      toCurrency,
      rate
    })
    .then(() => {

      fetchRates()

      setFromCurrency('')
      setToCurrency('')
      setRate('')
    })
    .catch(error => console.error(error))
  }

  // Delete Rate
  const deleteRate = (id) => {
    axios.delete(`http://localhost:8080/rates/${id}`)
      .then(() => {
        fetchRates()
      })
      .catch(error => console.error(error))
  }

  // Edit Rate
  const editRate = (rate) => {
    setFromCurrency(rate.fromCurrency)
    setToCurrency(rate.toCurrency)
    setRate(rate.rate)
    setEditingId(rate.id)
  }

  // Update Rate
  const updateRate = () => {
    axios.put(`http://localhost:8080/rates/${editingId}`, {
      fromCurrency,
      toCurrency,
      rate
    })
    .then(() => {
      fetchRates()
      setFromCurrency('')
      setToCurrency('')
      setRate('')
      setEditingId(null)
    })
    .catch(error => console.error(error))
  }

  // Swap Currencies
  const swapCurrencies = () => {
    const temp = convertFrom
    setConvertFrom(convertTo)
    setConvertTo(temp)
  }

  // Convert Currency
  const convertCurrency = () => {
    if (!amount || !convertFrom || !convertTo) return
    if (convertFrom === convertTo) {
      alert("Cannot convert same currency")
      return
    }
    axios.get('http://localhost:8080/convert', {
      params: {
        from: convertFrom,
        to: convertTo,
        amount: amount
      }
    })
    .then(response => {
      setResult(response.data)
    })
    .catch(error => console.error(error))
  }

  // Get Unique Currencies for Dropdowns
  const currencies = [
    ...new Set(
      rates.flatMap(rate => [rate.fromCurrency, rate.toCurrency])
    )
  ]

  return (
    <div className="container">
      <h1 className="title">Forex Rates</h1>

      <div className="converter-card">
        <h2>Currency Converter</h2>

        <div className="converter-row">
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <select
            value={convertFrom}
            onChange={(e) => setConvertFrom(e.target.value)}
          >
            <option value="">From</option>
            {currencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>

          <button className="swap-btn" onClick={swapCurrencies}>
            ⇄
          </button>

          <select
            value={convertTo}
            onChange={(e) => setConvertTo(e.target.value)}
          >
            <option value="">To</option>
            {currencies.map(currency => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>

          <button onClick={convertCurrency}>
            Convert
          </button>
        </div>

        {result && (
          <div className="result">
            {Number(result.amount).toLocaleString()} {result.from} ={" "}
            {Number(result.result).toLocaleString()} {result.to}
          </div>
        )}
      </div>

      {/* Add Rate Form */}
      <div className="form">
        <input
          type="text"
          placeholder="From Currency"
          value={fromCurrency}
          onChange={(e) => setFromCurrency(e.target.value)}
        />

        <input
          type="text"
          placeholder="To Currency"
          value={toCurrency}
          onChange={(e) => setToCurrency(e.target.value)}
        />

        <input
          type="number"
          placeholder="Rate"
          value={rate}
          onChange={(e) => setRate(e.target.value)}
        />

        {
          editingId ? (
            <button onClick={updateRate}>
              Update Rate
            </button>
          ) : (
            <button onClick={addRate}>
              Add Rate
            </button>
          )
        }
      </div>

      {/* Table */}
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Currency Pair</th>
            <th>Rate</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {rates.map(rate => (
            <tr key={rate.id}>
              <td>{rate.id}</td>
              <td>{rate.fromCurrency} - {rate.toCurrency}</td>
              <td>{rate.rate}</td>
              <td>
                <button 
                  className="edit-btn"
                  onClick={() => editRate(rate)}
                >
                  Edit
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => deleteRate(rate.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  )
}

export default App