/*import { createContext } from "react"
import main from "../config/gemini"
import PropTypes from "prop-types";
export const Context = createContext()
const ContextProvider = (props) => {
  const onSent = async (prompt) => {
    await main(prompt)
  }
  onSent("Mother of Dragons in Game of thrones?")

  const contextValue={}
  return(
    <Context.Provider value={contextValue}> {props.children}</Context.Provider>
  )
}
ContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ContextProvider
*/

import { createContext, useState } from "react"
import main from "../config/gemini"
import PropTypes from "prop-types";
export const Context = createContext()

const ContextProvider = (props) => {
  const [input, setInput] = useState("")
  const [recentPrompt, setRecentPrompt] = useState("")
  const [prevPrompt, setPrevPrompt] = useState([])
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resultData, setResultData] = useState("")

  const delayPara = (index, nextWord) => {
    setTimeout(function () {
      setResultData((prev) => prev + nextWord)
    }, 75 * index)
  }

  const newChat = () => {
    setLoading(false)
    setShowResult(false)
  }

  const onSent = async (prompt) => {
    setResultData("")
    setLoading(true)
    setShowResult(true)

    const sentPrompt = prompt ?? input;

    // Add sent prompt to previous prompts
    setPrevPrompt((prev) => [...prev, sentPrompt]);
    setRecentPrompt(sentPrompt);

    /*if (prompt !== undefined) {
      response = await main(prompt)

      setRecentPrompt(prompt)
    } else {
      setPrevPrompt((prev) => [...prev, input])
      setRecentPrompt(input)

      response = await main(input)
    }*/

    const response = await main(sentPrompt)

    let responseArray = response.split("**")
    let newResponse = ""

    for (let i = 0; i < responseArray.length; i++) {
      if (i == 0 || i % 2 !== 1) {
        newResponse += responseArray[i]
      } else {
        newResponse += "<b>" + responseArray[i] + "</b>"
      }
    }

    let newResponse2 = newResponse.split("*").join("</br>")

    let newResponseArray = newResponse2.split(" ")

    for (let i = 0; i < newResponseArray.length; i++) {
      const nextWord = newResponseArray[i]

      delayPara(i, nextWord + " ")
    }

    setLoading(false)
    setInput("")
  }

  const contextValue = {
    input,
    setInput,
    recentPrompt,
    setRecentPrompt,
    prevPrompt,
    setPrevPrompt,
    showResult,
    loading,
    resultData,
    onSent,
    newChat,
  }

  return (
    <Context.Provider value={contextValue}>{props.children}</Context.Provider>
  )
}
ContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};


export default ContextProvider
