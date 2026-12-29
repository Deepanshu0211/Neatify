import {Component,ReactNode} from "react";
export default class AppBoundary extends Component<{children:ReactNode},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<main style={{padding:40,background:"#e9dec2",color:"#514b3b",fontFamily:"monospace",minHeight:"100vh"}}><h1>Let’s put the kettle back on.</h1><p>Neatify couldn’t display this screen. Your saved preferences and files haven’t been cleared.</p><button onClick={()=>location.reload()}>Reopen Neatify</button></main>:this.props.children;}
}
