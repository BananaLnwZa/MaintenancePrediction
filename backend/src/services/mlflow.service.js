const axios = require('axios')

exports.predict = async (data) => {

  const response = await axios.post(
    'http://localhost:8000/predict',
    data
  )

  return response.data
}